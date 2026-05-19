export default function Footer() {
  return (
    <footer className="backdrop-blur border-t border-gray-200/50 dark:border-gray-700/50 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Our Location</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              123 Anywhere St.
              <br />
              Any City, Any Country
              <br />
              (123) 456 7890
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Social Media</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Facebook
              <br />
              Instagram
              <br />
              Twitter
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Contact</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">hello@bojis-hub.com</p>
          </div>
        </div>
        <div className="border-t border-gray-200/50 dark:border-gray-700/50 mt-8 pt-8 text-center text-sm text-gray-500 dark:text-gray-500">
          &copy; {new Date().getFullYear()} bojis-hub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
