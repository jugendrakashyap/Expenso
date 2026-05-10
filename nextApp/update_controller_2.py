import re

path = r'c:\Users\kjuge\Documents\jugendrakashyap\Expenso\server\controller\createGroup.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    'module.exports = { createGroupController, getGroups };',
    '''const getGroupById = async (req, res) => {
    try {
        const { groupId } = req.params;
        const group = await Group.findById(groupId).populate("members.user", "name email");
        if (!group) return res.status(404).json({ message: "Group not found" });
        res.status(200).json({ group });
    } catch (error) {
        console.log("Error in getGroupById:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

module.exports = { createGroupController, getGroups, getGroupById };'''
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
