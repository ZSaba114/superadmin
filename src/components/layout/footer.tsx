export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-4 mt-8 border-t border-stone-200">
      <div className="px-6">
        <div className="flex flex-col items-center justify-between space-y-4">
          <div className="text-center">
            <div className="text-sm text-stone-600">
              © {currentYear}, IPACT Consult inc. All rights reserved
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
