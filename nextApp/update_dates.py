import re

path = r'c:\Users\kjuge\Documents\jugendrakashyap\Expenso\nextApp\src\app\dashboard\moneySplit\page.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add state
content = content.replace(
    'const [isModalOpen, setIsModalOpen] = useState(false);',
    'const [isModalOpen, setIsModalOpen] = useState(false);\n    const [enableDates, setEnableDates] = useState(false);'
)

# Add toggle
content = content.replace(
    '<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Add Dates</label>',
    '''<div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium" style={{ color: 'var(--text)' }}>Add Dates</label>
                                    <button 
                                        type="button" 
                                        onClick={() => setEnableDates(!enableDates)}
                                        className={\elative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 dark:focus:ring-offset-gray-800 \\}
                                    >
                                        <span className={\inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform \\} />
                                    </button>
                                </div>'''
)

# Wrap inputs with opacity div
content = content.replace(
    '<div className="grid grid-cols-2 gap-4">',
    '<div className={\grid grid-cols-2 gap-4 transition-opacity \\}>'
)

# Add disabled attribute to start input
content = content.replace(
    '''                                            type="date" 
                                            defaultValue={new Date().toISOString().split('T')[0]}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white text-sm"''',
    '''                                            type="date" 
                                            defaultValue={new Date().toISOString().split('T')[0]}
                                            disabled={!enableDates}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white text-sm disabled:opacity-75 disabled:cursor-not-allowed"'''
)

# Add disabled attribute to end input
content = content.replace(
    '''                                            type="date" 
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white text-sm"''',
    '''                                            type="date" 
                                            disabled={!enableDates}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:bg-gray-700 dark:text-white text-sm disabled:opacity-75 disabled:cursor-not-allowed"'''
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Done")
