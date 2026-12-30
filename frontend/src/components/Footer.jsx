const Footer = () => (
  <footer className="mt-16 border-t border-slate-200/80 bg-white/70 backdrop-blur">
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-600">
      <p>
        <span className="font-bold text-blue-600">RentEase</span> • Flexible furniture & appliance rentals for modern living.
      </p>
      <div className="flex gap-6">
        <span>Free Maintenance</span>
        <span>Easy Relocation</span>
        <span>Refundable Deposit</span>
      </div>
    </div>
  </footer>
);

export default Footer;