export default function Sidebar({ links }) {
  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen p-5">
      <h2 className="text-2xl mb-6 font-bold">Menu</h2>

      <ul className="flex flex-col gap-3">
        {links.map((item, i) => (
          <li key={i}>
            <a
              href={item.href}
              className="block p-2 bg-gray-700 hover:bg-gray-600 rounded"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
