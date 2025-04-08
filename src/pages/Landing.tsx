import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Receipt, Clock, Upload, Download } from 'lucide-react';

export default function Landing() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b">
        <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="text-2xl font-bold">Bank Statement Manager</div>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/register">
              <Button>Open an account</Button>
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-24">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <h1 className="text-5xl font-bold tracking-tight">
                Painless statement management
              </h1>
              <p className="text-xl text-gray-600">
                Say goodbye to mountains of paperwork. No more endless searching for receipts.
              </p>
              <div className="flex gap-4">
                <Link to="/register">
                  <Button size="lg">Get started</Button>
                </Link>
                <Button variant="outline" size="lg">See how it works</Button>
              </div>
            </div>
            <div className="flex-1">
              <div className="bg-gray-100 rounded-lg p-8">
                <img
                  src="https://placehold.co/600x400"
                  alt="Dashboard preview"
                  className="rounded-lg shadow-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-gray-50 py-24">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">
              Everything you need to manage your statements
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <Upload className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Easy Upload</h3>
                <p className="text-gray-600">
                  Upload your statements with just a few clicks. We'll handle the rest.
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <Receipt className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Smart Processing</h3>
                <p className="text-gray-600">
                  Our system automatically extracts and categorizes your transactions.
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <Download className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Easy Export</h3>
                <p className="text-gray-600">
                  Download your processed statements in various formats.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-24">
          <div className="text-center space-y-6">
            <h2 className="text-3xl font-bold">Ready to get started?</h2>
            <p className="text-xl text-gray-600">
              Join thousands of users who have simplified their statement management.
            </p>
            <Link to="/register">
              <Button size="lg">Create your account</Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="text-center text-gray-600">
            © 2024 Bank Statement Manager. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}