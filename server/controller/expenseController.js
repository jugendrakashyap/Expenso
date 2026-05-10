const { Expense } = require("../models/expenseModel");
const { Group } = require("../models/groupModel");
const { simplifyDebts } = require("../utils/debtSimplification");

const addExpense = async (req, res) => {
    try {
        const { groupId, description, amount, date, splits } = req.body;
        const paidBy = req.body.paidBy || req.userId; // Use provided or default to current user

        // Validation
        if (!groupId || !description || !amount || !paidBy || !splits || splits.length === 0) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Verify total splits equal the total amount
        const splitTotal = splits.reduce((acc, curr) => acc + curr.amount, 0);
        if (Math.abs(splitTotal - amount) > 0.01) {
            return res.status(400).json({ message: "The split amounts do not add up to the total expense amount in ₹" });
        }

        const expense = await Expense.create({
            groupId,
            description,
            amount,
            paidBy,
            date,
            splits
        });

        res.status(201).json({ message: "Expense added successfully", expense });
    } catch (error) {
        console.error("Error adding expense:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getGroupExpenses = async (req, res) => {
    try {
        const { groupId } = req.params;
        const expenses = await Expense.find({ groupId })
            .populate("paidBy", "name email")
            .populate("splits.user", "name email")
            .sort({ date: -1 });

        res.status(200).json({ expenses, currentUserId: req.userId });
    } catch (error) {
        console.error("Error fetching group expenses:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getGroupBalances = async (req, res) => {
    try {
        const { groupId } = req.params;
        
        // Find all expenses for the group
        const expenses = await Expense.find({ groupId });
        
        // Calculate net balances
        // balances map: userId -> net amount
        // positive = owed money, negative = owes money
        const balances = {};

        expenses.forEach(exp => {
            const payerId = exp.paidBy.toString();
            if (!balances[payerId]) balances[payerId] = 0;
            
            // The payer is owed the total amount of the expense
            balances[payerId] += exp.amount;

            // Subtract what everyone owes from their balances
            exp.splits.forEach(split => {
                const owingUserId = split.user.toString();
                if (!balances[owingUserId]) balances[owingUserId] = 0;
                
                balances[owingUserId] -= split.amount;
            });
        });

        // Run debt simplification
        const simplifiedDebts = simplifyDebts(balances);

        // Populate user details for the debts using the Group members
        const group = await Group.findById(groupId).populate("members.user", "name email");
        const userMap = {};
        if (group && group.members) {
            group.members.forEach(m => {
                if (m.user && m.user._id) {
                    userMap[m.user._id.toString()] = m.user.name || m.user.email;
                }
            });
        }

        const namedDebts = simplifiedDebts.map(debt => ({
            fromId: debt.from,
            toId: debt.to,
            from: userMap[debt.from] || 'Unknown User',
            to: userMap[debt.to] || 'Unknown User',
            amount: debt.amount
        }));

        res.status(200).json({ 
            netBalances: balances, 
            simplifiedDebts: namedDebts 
        });
    } catch (error) {
        console.error("Error calculating group balances:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const updateExpense = async (req, res) => {
    try {
        const { expenseId } = req.params;
        const { description, amount, splits } = req.body;
        
        const expense = await Expense.findById(expenseId);
        if (!expense) return res.status(404).json({ message: "Expense not found" });

        // Update fields
        if (description) expense.description = description;
        if (amount) expense.amount = amount;
        if (splits && splits.length > 0) {
            // Verify total splits equal the total amount
            const splitTotal = splits.reduce((acc, curr) => acc + curr.amount, 0);
            if (Math.abs(splitTotal - (amount || expense.amount)) > 0.01) {
                return res.status(400).json({ message: "The split amounts do not add up to the total expense amount" });
            }
            expense.splits = splits;
        }

        await expense.save();
        res.status(200).json({ message: "Expense updated successfully", expense });
    } catch (error) {
        console.error("Error updating expense:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const deleteExpense = async (req, res) => {
    try {
        const { expenseId } = req.params;
        const expense = await Expense.findById(expenseId);
        if (!expense) return res.status(404).json({ message: "Expense not found" });

        await Expense.findByIdAndDelete(expenseId);
        res.status(200).json({ message: "Expense deleted successfully" });
    } catch (error) {
        console.error("Error deleting expense:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

module.exports = { addExpense, getGroupExpenses, getGroupBalances, updateExpense, deleteExpense };
