import re

path = r'c:\Users\kjuge\Documents\jugendrakashyap\Expenso\nextApp\src\app\dashboard\moneySplit\page.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    "import Link from 'next/link'",
    "import Link from 'next/link'\nimport { getToken } from '../../../lib/auth'\nimport { useSession } from 'next-auth/react'"
)

# We need to add session to the component
content = content.replace(
    "const [loading, setLoading] = useState(true);",
    "const [loading, setLoading] = useState(true);\n    const { data: session } = useSession();\n    \n    const getHeaders = () => {\n        const token = getToken();\n        return { headers: { Authorization: \Bearer \\ } };\n    };"
)

content = content.replace(
    "const res = await axios.get(${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/groups);",
    "const res = await axios.get(${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/groups, getHeaders());"
)

content = content.replace(
    "await axios.post(${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group, payload);",
    "await axios.post(${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/group, payload, getHeaders());"
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
