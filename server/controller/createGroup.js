const { Group } = require("../models/groupModel.js");
const { Expense } = require("../models/expenseModel");

const createGroupController = async (req, res) => {
    try {
        const { name, type, startDate, endDate, members } = req.body;
        
        // Assume req.userId contains the authenticated user ID (from your auth middleware)
        const createdBy = req.userId; 

        // Prepare members array including the creator if needed, or rely on frontend to pass them
        const groupMembers = members && Array.isArray(members) 
            ? members.map(id => ({ user: id })) 
            : [];
            
        // Automatically add the creator to the group if they aren't already included
        if (createdBy && !groupMembers.find(m => m.user === createdBy)) {
            groupMembers.push({ user: createdBy });
        }

        const group = await Group.create({ 
            name, 
            type, 
            startDate: startDate || undefined, 
            endDate: endDate || undefined,
            members: groupMembers,
            createdBy
        });
        
        res.status(201).json({ group, message: "Group created successfully" });
    } catch (error) {
        console.log("Error in createGroupController:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const getGroups = async (req, res) => {
    try {
        // Find groups where the user is a member.
        const userId = req.userId;
        const filter = userId ? { "members.user": userId } : {};
        const groups = await Group.find(filter).sort({ createdAt: -1 }).lean();
        
        // Aggregate total expenses for each group
        const groupIds = groups.map(g => g._id);
        const expensesAggregation = await Expense.aggregate([
            { $match: { groupId: { $in: groupIds } } },
            { $group: { _id: "$groupId", totalSpent: { $sum: "$amount" } } }
        ]);

        const totalsMap = {};
        expensesAggregation.forEach(agg => {
            totalsMap[agg._id.toString()] = agg.totalSpent;
        });

        groups.forEach(g => {
            g.totalSpent = totalsMap[g._id.toString()] || 0;
        });

        res.status(200).json({ groups });
    } catch (error) {
        console.log("Error in getGroups:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const getGroupById = async (req, res) => {
    try {
        const { groupId } = req.params;
        const group = await Group.findById(groupId).populate("members.user", "name email");
        if (!group) return res.status(404).json({ message: "Group not found" });
        
        const isMember = req.userId ? group.members.some(m => m.user._id.toString() === req.userId.toString()) : false;
        
        res.status(200).json({ group, isMember });
    } catch (error) {
        console.log("Error in getGroupById:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const joinGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.userId;
        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        // Check if user is already a member
        const isMember = group.members.some(member => member.user.toString() === userId.toString());
        if (!isMember) {
            group.members.push({ user: userId });
            await group.save();
        }
        res.status(200).json({ message: "Joined group successfully", group });
    } catch (error) {
        console.log("Error in joinGroup:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const deleteGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.userId;
        
        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        // Check if the user trying to delete is the creator
        if (group.createdBy.toString() !== userId.toString()) {
            return res.status(403).json({ message: "Only the group creator can delete this group" });
        }

        // Delete all expenses associated with the group
        await Expense.deleteMany({ groupId });

        // Delete the group itself
        await Group.findByIdAndDelete(groupId);

        res.status(200).json({ message: "Group deleted successfully" });
    } catch (error) {
        console.log("Error in deleteGroup:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

module.exports = { createGroupController, getGroups, getGroupById, joinGroup, deleteGroup };