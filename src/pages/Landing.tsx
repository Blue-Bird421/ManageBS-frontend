import React from 'react';
import { Link } from 'react-router-dom';
import Header from "../components/Header";
import { Button } from '../components/ui/button';
import { Receipt, Clock, Upload, Download, TrendingUp, Shield, Zap, FileText, FolderOpen, CheckCircle } from 'lucide-react';

export default function Landing() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main>
        {/* Hero Section */}
        <section className="relative modern-background">
          <div className="flowing-shapes">
            <div className="shape shape-1 parallax-slow"></div>
            <div className="shape shape-2 parallax-medium"></div>
            <div className="shape shape-3 parallax-fast"></div>
          </div>
          <div className="wave-pattern"></div>
          
          <div className="container mx-auto px-4 py-24 relative content-layer">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="flex-1 space-y-8">
                <div className="space-y-4">
                  <h1 className="text-6xl font-bold tracking-tight leading-tight">
                    Bank Statements
                    <span className="block text-destructive">Suck.</span>
                    <span className="block text-primary">We Made It Less Painful.</span>
                  </h1>
                  <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
                    Upload your bank statement. Upload bills. Zip. Done.
                    <br />
                    Perfect for freelancers in Europe who don't want to lose their minds during tax season.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Link to="/register">
                    <Button size="lg" className="btn-secondary h-12 px-8 text-base font-medium">
                      Upload Your Statement
                    </Button>
                  </Link>
                  <div className="flex flex-col justify-center">
                    <span className="text-sm text-muted-foreground">(It's free. Save your sanity.)</span>
                  </div>
                </div>
                <div className="flex items-center gap-8 pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">10k+</div>
                    <div className="text-sm text-muted-foreground">Statements processed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">Zero</div>
                    <div className="text-sm text-muted-foreground">Files stored</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">10min</div>
                    <div className="text-sm text-muted-foreground">Average completion</div>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 relative">
                <div className="relative">
                  {/* Main Dashboard Mockup */}
                  <div className="bg-background/80 backdrop-blur-sm border border-border rounded-2xl shadow-2xl overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500">
                    <div className="bg-muted/50 p-4 border-b border-border">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <div className="ml-4 text-sm font-medium">Clean UI. Stupidly simple.</div>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Your Transactions</h3>
                        <div className="text-2xl font-bold text-primary">€3,247.85</div>
                      </div>
                      <div className="space-y-3">
                        {[
                          { name: "Uber Eats", amount: "-€24.50", type: "expense", icon: "🚗", bill: false },
                          { name: "Client Payment", amount: "+€2,850.00", type: "income", icon: "💼", bill: true },
                          { name: "OpenAI Subscription", amount: "-€20.00", type: "expense", icon: "🤖", bill: false },
                        ].map((transaction, i) => (
                          <div key={i} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm">
                                {transaction.icon}
                              </div>
                              <span className="font-medium">{transaction.name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`font-semibold ${
                                transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {transaction.amount}
                              </span>
                              {transaction.bill ? (
                                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">✓ Bill</span>
                              ) : (
                                <button className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90">
                                  Upload
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Floating Elements */}
                  <div className="absolute -top-4 -right-4 bg-primary text-primary-foreground p-3 rounded-xl shadow-lg animate-bounce">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div className="absolute -bottom-4 -left-4 bg-secondary text-secondary-foreground p-3 rounded-xl shadow-lg animate-pulse">
                    <Shield className="w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-24 bg-muted/30 relative">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4 tracking-tight">
                How It Works
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Simple 3-step flow. No confusion, no chaos.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {/* Step 1 */}
              <div className="group bg-background/80 backdrop-blur-sm p-8 rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-primary uppercase tracking-wide">
                    Step 1
                  </div>
                  <h3 className="text-xl font-bold text-foreground leading-tight">
                    Upload Your Statement
                  </h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    Just drag and drop your PDF. We'll parse and show you every transaction clearly. No manual data entry, no confusion.
                  </p>
                </div>
              </div>
              
              {/* Step 2 */}
              <div className="group bg-background/80 backdrop-blur-sm p-8 rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Receipt className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-primary uppercase tracking-wide">
                    Step 2
                  </div>
                  <h3 className="text-xl font-bold text-foreground leading-tight">
                    Upload Bills
                  </h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    Each transaction gets an "Upload Bill" button. Add the bill. We mark it as done. Simple as that. No more hunting through folders.
                  </p>
                </div>
              </div>
              
              {/* Step 3 */}
              <div className="group bg-background/80 backdrop-blur-sm p-8 rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Download className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-primary uppercase tracking-wide">
                    Step 3
                  </div>
                  <h3 className="text-xl font-bold text-foreground leading-tight">
                    Download Everything
                  </h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    We package your bills into a neat folder. All files renamed to match their transactions. Accountant-ready. Tax season sorted.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What You Get Section */}
        <section className="py-24 relative modern-background">
          <div className="container mx-auto px-4 content-layer">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">What You Get</h2>
              <p className="text-xl text-muted-foreground">Everything you need. Nothing you don't.</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="flex items-center gap-4 p-6 bg-background/80 backdrop-blur-sm border rounded-xl">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <FolderOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">Accountant-ready zipped folder</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-6 bg-background/80 backdrop-blur-sm border rounded-xl">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <span className="text-primary text-lg">🧘</span>
                </div>
                <div>
                  <div className="font-semibold">Zero stress, zero confusion</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-6 bg-background/80 backdrop-blur-sm border rounded-xl">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">Save hours every month</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-6 bg-background/80 backdrop-blur-sm border rounded-xl">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <span className="text-primary text-lg">🔍</span>
                </div>
                <div>
                  <div className="font-semibold">Clean, readable UI</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-6 bg-background/80 backdrop-blur-sm border rounded-xl">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">All files stay private</div>
                  <div className="text-sm text-muted-foreground">(we never store them)</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-6 bg-background/80 backdrop-blur-sm border rounded-xl">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">Lightning fast processing</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof Section */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-8">What Freelancers Say</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="bg-background/80 backdrop-blur-sm p-8 rounded-2xl shadow-sm border">
                <div className="mb-4">
                  <div className="flex text-yellow-400 mb-2">
                    {"★".repeat(5)}
                  </div>
                  <p className="text-lg italic mb-4">
                    "Used to dread this every quarter. Now it's 10 minutes max."
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold">A</span>
                  </div>
                  <div>
                    <div className="font-semibold">Alex</div>
                    <div className="text-sm text-muted-foreground">Freelance Designer from Berlin</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-background/80 backdrop-blur-sm p-8 rounded-2xl shadow-sm border">
                <div className="mb-4">
                  <div className="flex text-yellow-400 mb-2">
                    {"★".repeat(5)}
                  </div>
                  <p className="text-lg italic mb-4">
                    "My CA actually thanked me. First time ever."
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold">L</span>
                  </div>
                  <div>
                    <div className="font-semibold">Lucía</div>
                    <div className="text-sm text-muted-foreground">UX Writer, Madrid</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 relative modern-background">
          <div className="container mx-auto px-4 content-layer">
            <div className="text-center space-y-8 max-w-3xl mx-auto">
              <h2 className="text-4xl font-bold">No more folder chaos.<br />No more "where did I save that?"</h2>
              <p className="text-xl text-muted-foreground">
                Start now — it's free.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <Button size="lg" className="btn-secondary h-12 px-8 text-base font-medium">
                    Upload Bank Statement
                  </Button>
                </Link>
                <Button variant="outline" size="lg" className="btn-outline h-12 px-8 text-base">
                  See how it works
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Files never stored • Works with all EU banks
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 mt-auto bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4">
            <div className="text-lg font-semibold">Built for freelancers, by freelancers.</div>
            <div className="text-muted-foreground">
              We're not a bank. We just hate this process as much as you do.
            </div>
            <div className="text-sm text-muted-foreground">
              © 2025 ManageBS. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}