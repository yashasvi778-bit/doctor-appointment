import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Search, Users, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <svg className="h-8 w-8 text-medical-blue" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 8h-2v3h-3v2h3v3h2v-3h3v-2h-3V8zM4 6h5v2H4v5h2v2H4v5h5v2H4c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2zm0 0V4c0-1.1.9-2 2-2h5v2H6v2H4zm7 10.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                </svg>
                <span className="ml-2 text-xl font-semibold text-gray-900">MedBook</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button 
                  variant="outline"
                  className="border-medical-blue text-medical-blue hover:bg-medical-blue hover:text-white"
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button 
                  className="bg-medical-blue hover:bg-blue-700"
                >
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Your Health,</span>{' '}
                  <span className="block text-medical-blue xl:inline">Simplified</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Book appointments with top doctors, manage your health records, and get the care you deserve. 
                  All in one secure, easy-to-use platform.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Button 
                      onClick={() => window.location.href = '/api/login'}
                      className="w-full flex items-center justify-center px-8 py-3 text-base font-medium bg-medical-blue hover:bg-blue-700 md:py-4 md:text-lg md:px-10"
                    >
                      Get Started
                    </Button>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
          <div className="h-56 w-full bg-gradient-to-r from-blue-400 to-blue-600 sm:h-72 md:h-96 lg:w-full lg:h-full flex items-center justify-center">
            <svg className="h-32 w-32 text-white opacity-50" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 8h-2v3h-3v2h3v3h2v-3h3v-2h-3V8zM4 6h5v2H4v5h2v2H4v5h5v2H4c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2zm0 0V4c0-1.1.9-2 2-2h5v2H6v2H4zm7 10.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-medical-blue font-semibold tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need for better healthcare
            </p>
          </div>

          <div className="mt-10">
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader>
                  <Calendar className="h-8 w-8 text-medical-blue mx-auto" />
                  <CardTitle className="text-center">Easy Booking</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">
                    Schedule appointments with your preferred doctors in just a few clicks
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Search className="h-8 w-8 text-medical-blue mx-auto" />
                  <CardTitle className="text-center">Find Specialists</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">
                    Search for doctors by specialization, location, and availability
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Users className="h-8 w-8 text-medical-blue mx-auto" />
                  <CardTitle className="text-center">Verified Doctors</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">
                    All doctors are verified professionals with proper licensing
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Shield className="h-8 w-8 text-medical-blue mx-auto" />
                  <CardTitle className="text-center">Secure & Private</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">
                    Your health data is protected with enterprise-grade security
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-medical-blue">
        <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            <span className="block">Ready to get started?</span>
            <span className="block">Book your first appointment today.</span>
          </h2>
          <p className="mt-4 text-lg leading-6 text-blue-200">
            Join thousands of patients who trust MedBook for their healthcare needs.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="mt-8 w-full sm:w-auto bg-white text-medical-blue hover:bg-gray-100 font-semibold px-8 py-3"
          >
            Sign Up Now
          </Button>
        </div>
      </div>
    </div>
  );
}
