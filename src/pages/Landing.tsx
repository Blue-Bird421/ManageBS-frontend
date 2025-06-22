import React from 'react';
import { Link } from 'react-router-dom';
import Header from "../components/Header";
import { Button } from '../components/ui/button';
import { Receipt, Clock, Upload, Download, TrendingUp, Shield, Zap } from 'lucide-react';

export default function Landing() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5"></div>
          <div className="container mx-auto px-4 py-24 relative">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="flex-1 space-y-8">
                <div className="space-y-4">
                  <h1 className="text-6xl font-bold tracking-tight leading-tight">
                    Painless statement
                    <span className="block text-primary">management</span>
                  </h1>
                  <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
                    Transform your financial chaos into organized clarity. Upload, process, and manage your bank statements with intelligent automation.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Link to="/register">
                    <Button size="lg" className="btn-secondary h-12 px-8 text-base font-medium">
                      Get started free
                    </Button>
                  </Link>
                  <Button variant="outline" size="lg" className="btn-outline h-12 px-8 text-base">
                    Watch demo
                  </Button>
                </div>
                <div className="flex items-center gap-8 pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">10k+</div>
                    <div className="text-sm text-muted-foreground">Statements processed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">99.9%</div>
                    <div className="text-sm text-muted-foreground">Accuracy rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">5min</div>
                    <div className="text-sm text-muted-foreground">Average processing</div>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 relative">
                <div className="relative">
                  {/* Main Dashboard Mockup */}
                  <div className="bg-background border border-border rounded-2xl shadow-2xl overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500">
                    <div className="bg-muted/50 p-4 border-b border-border">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <div className="ml-4 text-sm font-medium">ManageBS Dashboard</div>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Recent Transactions </h3>
                        <div className="text-2xl font-bold text-primary">$3,247.85</div>
                      </div>
                      <div className="space-y-3">
                        {[
                          { name: "Uber", amount: "-$24.50", type: "expense", icon: "🚗" },
                          { name: "Upwork", amount: "+$2,850.00", type: "income", icon: "💼" },
                          { name: "OpenAI", amount: "-$20.00", type: "expense", icon: "🤖" },

                          // { name: "Netflix", amount: "-$15.99", type: "expense", icon: "📺" },
                          // { name: "Spotify", amount: "-$9.99", type: "expense", icon: "🎵" },
      
                        ].map((transaction, i) => (
                          <div key={i} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm">
                                {transaction.icon}
                              </div>
                              <span className="font-medium">{transaction.name}</span>
                            </div>
                            <span className={`font-semibold ${
                              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Floating Elements */}
                  <div className="absolute -top-4 -right-4 bg-primary text-primary-foreground p-3 rounded-xl shadow-lg animate-bounce">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div className="absolute -bottom-4 -left-4 bg-secondary text-secondary-foreground p-3 rounded-xl shadow-lg animate-pulse">
                    <Shield className="w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">
                Everything you need for financial clarity
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Powerful tools designed to simplify your financial management workflow
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="group bg-background p-8 rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Smart Upload</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Drag and drop your PDF statements. Our AI instantly extracts and categorizes every transaction with 99.9% accuracy.
                </p>
              </div>
              
              <div className="group bg-background p-8 rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Lightning Fast</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Process months of statements in seconds. Advanced algorithms handle complex formats and multiple currencies seamlessly.
                </p>
              </div>
              
              <div className="group bg-background p-8 rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Receipt className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Receipt Management</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Link receipts to transactions effortlessly. Organize, search, and export everything in one centralized dashboard.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-24">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div className="space-y-2">
                <div className="text-4xl font-bold text-primary">10,000+</div>
                <div className="text-muted-foreground">Statements Processed</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl font-bold text-primary">99.9%</div>
                <div className="text-muted-foreground">Accuracy Rate</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl font-bold text-primary">5min</div>
                <div className="text-muted-foreground">Average Processing</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl font-bold text-primary">24/7</div>
                <div className="text-muted-foreground">Support Available</div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10">
          <div className="container mx-auto px-4">
            <div className="text-center space-y-8 max-w-3xl mx-auto">
              <h2 className="text-4xl font-bold">Ready to transform your finances?</h2>
              <p className="text-xl text-muted-foreground">
                Join thousands of professionals who've simplified their financial management with ManageBS
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <Button size="lg" className="btn-secondary h-12 px-8 text-base font-medium">
                    Start free trial
                  </Button>
                </Link>
                <Button variant="outline" size="lg" className="btn-outline h-12 px-8 text-base">
                  Schedule demo
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                No credit card required • 14-day free trial • Cancel anytime
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 mt-auto bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center text-muted-foreground">
            © 2024 ManageBS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}