// components/Footer.js
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-12 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-2xl font-bold mb-4">KLIPSO</h3>
          <p>Where editing meets innovation.</p>
        </div>
        
        <div>
          <h4 className="font-bold mb-4">Product</h4>
          <ul className="space-y-2">
            <li><a href="#Features" className="hover:text-blue-400">Features</a></li>
            <li> <a href="#Pricing" className="hover:text-blue-400">Pricing</a> </li>
            <li><a href="#" className="hover:text-blue-400">Use Cases</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-bold mb-4">Company</h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-blue-400">About</a></li>
            <li><a href="#" className="hover:text-blue-400">Blog</a></li>
            <li><a href="#" className="hover:text-blue-400">Careers</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-bold mb-4">Connect</h4>
          <div className="flex space-x-4">
            <div class="flex space-x-4">
  <a href="https://www.instagram.com/" class="text-gray-400 hover:text-pink-500">
    <span class="sr-only">Instagram</span>
    <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fill-rule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 012.153 2.153c.247.636.398 1.363.444 2.427.048 1.024.06 1.378.06 3.808s-.012 2.784-.06 3.808c-.046 1.064-.197 1.791-.444 2.427a4.902 4.902 0 01-2.153 2.153c-.636.247-1.363.398-2.427.444-1.024.048-1.378.06-3.808.06s-2.784-.012-3.808-.06c-1.064-.046-1.791-.197-2.427-.444a4.902 4.902 0 01-2.153-2.153c-.247-.636-.398-1.363-.444-2.427-.048-1.024-.06-1.378-.06-3.808s.012-2.784.06-3.808c.046-1.064.197-1.791.444-2.427a4.902 4.902 0 012.153-2.153c.636-.247 1.363-.398 2.427-.444C9.531 2.013 9.885 2 12.315 2zM12 7a5 5 0 100 10 5 5 0 000-10zm0 8a3 3 0 110-6 3 3 0 010 6zm6.406-11.845a1.25 1.25 0 100 2.5 1.25 1.25 0 000-2.5z" clip-rule="evenodd" />
    </svg>
  </a>

  <a href="https://x.com/" class="text-gray-400 hover:text-blue-400">
    <span class="sr-only">Twitter</span>
    <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
    </svg>
  </a>

  <a href="https://discord.com/" class="text-gray-400 hover:text-indigo-500">
    <span class="sr-only">Discord</span>
    <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19.54 0c1.356 0 2.46 1.104 2.46 2.472v16.094c0 1.368-1.104 2.472-2.46 2.472h-2.425l-1.33 1.33a1.737 1.737 0 0 1-2.454 0l-1.33-1.33H4.46C3.104 21.038 2 19.934 2 18.566V2.472C2 1.104 3.104 0 4.46 0h15.08zm-2.91 8.016c-.39 0-.706.315-.706.705s.315.706.706.706c.39 0 .705-.315.705-.706s-.315-.705-.705-.705zm-4.218 0c-.39 0-.706.315-.706.705s.315.706.706.706c.39 0 .705-.315.705-.706s-.315-.705-.705-.705zm-4.217 0c-.39 0-.706.315-.706.705s.315.706.706.706c.39 0 .705-.315.705-.706s-.315-.705-.705-.705z"/>
    </svg>
  </a>
</div>
          </div>
        </div>
      </div>
      
      <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-700 text-center text-sm text-gray-400">
        <p>© 2023 KLIPSO. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;