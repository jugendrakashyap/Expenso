import re

path = r'c:\Users\kjuge\Documents\jugendrakashyap\Expenso\server\controller\createGroup.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    'module.exports = { createGroupController };',
    '''const getGroups = async (req, res) => {
    try {
        // Find groups where the user is a member. Fallback to all if no user attached yet for testing.
        const userId = req.user ? req.user.id : null;
        const filter = userId ? { "members.user": userId } : {};
        const groups = await Group.find(filter).sort({ createdAt: -1 });
        res.status(200).json({ groups });
    } catch (error) {
        console.log("Error in getGroups:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

module.exports = { createGroupController, getGroups };'''
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
