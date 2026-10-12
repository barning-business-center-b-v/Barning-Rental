export default function Footer() {
  return (
    <>
      <footer className="bg-navy text-paper py-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h1 className="text-4xl sm:text-h1">Barning Rental</h1>
        </div>
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div>
            <div className="my-4">
              <p>De Roysloot</p>
              <p>2231 NZ Rijnsburg</p>
            </div>
            <div>
              <div className="flex gap-1">
                <p className="font-bold">T: </p>
                <p>070 - 5142222</p>
              </div>
              <div className="flex gap-1">
                <p className="font-bold">E: </p>
                <p>verkoop@barning.nl</p>
              </div>
              <div className="flex gap-1">
                <p className="font-bold">KVK: </p>
                <p>27195419</p>
              </div>
              <div className="flex gap-1">
                <p className="font-bold">BTW: </p>
                <p>NL8099.27.846.B01</p>
              </div>
              <div className="flex gap-1">
                <p className="font-bold">Bank: </p>
                <p>NL21INGB0693434600</p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
