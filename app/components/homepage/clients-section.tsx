export default function ClientsComponent() {
  return (
    <>
      <div className="h-px w-full bg-line"></div>
      <div className="p-8">
        <h3 className="mx-auto max-w-7xl mb-8 px-6">
          Wij werkven voor onder meer
        </h3>
        <ul className="mx-auto max-w-7xl flex flex-col justify-center md:flex-row md:justify-between px-6">
          <li className="flex items-center border-dashed border-2 border-text-soft p-4 h-16 w-48 rounded-sm ">
            klantenlogo
          </li>
          <li className="flex items-center border-dashed border-2 border-text-soft p-4 h-16 w-48">
            klantenlogo
          </li>
          <li className="flex items-center border-dashed border-2 border-text-soft p-4 h-16 w-48">
            klantenlogo
          </li>
          <li className="flex items-center border-dashed border-2 border-text-soft p-4 h-16 w-48">
            klantenlogo
          </li>
          <li className="flex items-center border-dashed border-2 border-text-soft p-4 h-16 w-48">
            klantenlogo
          </li>
        </ul>
      </div>
    </>
  );
}
