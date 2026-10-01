export default function ClientsComponent() {
  return (
    <>
      <div className="h-px w-full bg-line"></div>
      <div className="p-8">
        <h3 className="mb-8">Wij werkven voor onder meer</h3>
        <ul className="mx-auto flex flex-col justify-center md:flex-row md:justify-evenly px-6">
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
