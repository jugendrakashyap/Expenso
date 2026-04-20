export default function Recipe({ setPopup, recipe }) {
  return (
    <div className="w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-black/40">
      <div className="w-3/4 h-3/4 m-5 border-2 rounded-xl shadow-xl flex flex-col" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <h1 className="text-lg font-semibold text-blue-600">Recipe</h1>
          <button
            className="w-9 h-9 border rounded-lg text-2xl cursor-pointer flex items-center justify-center hover:opacity-70 transition-opacity"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setPopup('')}
          >×</button>
        </div>
        <div className="flex flex-1 overflow-hidden p-5 gap-5">
          <iframe
            className="rounded-lg flex-1"
            height="100%"
            src={recipe.video}
            title="Recipe video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <div className="w-1/2 overflow-y-auto border rounded-lg p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
            <h3 className="text-base font-semibold mb-3">Steps</h3>
            <ul className="flex flex-col gap-2">
              {recipe.steps.map((step, index) => (
                <li key={index} className="rounded-lg px-4 py-2.5 text-sm font-medium" style={{ background: 'var(--surface)' }}>
                  {index + 1}. {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
