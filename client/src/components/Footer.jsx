import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer p-10 bg-base-200 text-base-content border-t border-white/5 mt-auto">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full gradient-gold flex items-center justify-center text-navy-900 font-bold">G</div>
          <span className="text-xl font-bold">Golf Charity</span>
        </div>
        <p className="opacity-70 max-w-xs">
          Empowering communities through the game of golf. Play, win, and give back.
        </p>
      </div> 
      <div>
        <span className="footer-title opacity-100">Platform</span> 
        <Link to="/pricing" className="link link-hover opacity-70">Pricing</Link>
        <Link to="/charities" className="link link-hover opacity-70">Our Charities</Link>
        <Link to="/draws" className="link link-hover opacity-70">Draw Results</Link>
      </div> 
      <div>
        <span className="footer-title opacity-100">Legal</span> 
        <a className="link link-hover opacity-70">Terms of use</a>
        <a className="link link-hover opacity-70">Privacy policy</a>
        <a className="link link-hover opacity-70">Cookie policy</a>
      </div>
    </footer>
  );
};

export default Footer;
