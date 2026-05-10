import re

path = r'c:\Users\kjuge\Documents\jugendrakashyap\Expenso\nextApp\src\app\dashboard\moneySplit\[groupId]\page.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    "import Link from 'next/link';",
    "import Link from 'next/link';\nimport { getToken } from '../../../../lib/auth';\nimport { useSession } from 'next-auth/react';"
)

content = content.replace(
    "const [loading, setLoading] = useState(true);",
    "const [loading, setLoading] = useState(true);\n    const { data: session } = useSession();\n    \n    const getHeaders = () => {\n        const token = getToken();\n        return { headers: { Authorization: \Bearer \\ } };\n    };"
)

content = content.replace(
    "axios.get(${apiUrl}/group/),",
    "axios.get(${apiUrl}/group/, getHeaders()),"
)

content = content.replace(
    "axios.get(${apiUrl}/group//expenses),",
    "axios.get(${apiUrl}/group//expenses, getHeaders()),"
)

content = content.replace(
    "axios.get(${apiUrl}/group//balances)",
    "axios.get(${apiUrl}/group//balances, getHeaders())"
)

content = content.replace(
    "await axios.post(${apiUrl}/expense, payload);",
    "await axios.post(${apiUrl}/expense, payload, getHeaders());"
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
