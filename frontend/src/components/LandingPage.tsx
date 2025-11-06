import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Activity, Shield, TrendingUp, Users } from "lucide-react";

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="size-8 text-blue-600" />
            <span className="text-xl">BP Monitor AI</span>
          </div>
          <Button onClick={() => onNavigate('login')}>Login</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl mb-6">
          AI-Powered Blood Pressure Management
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Intelligent monitoring with doctor supervision. Track your BP, get AI-powered insights, and receive validated medical guidance.
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" onClick={() => onNavigate('patient-register')}>
            Register as Patient
          </Button>
          <Button size="lg" variant="outline" onClick={() => onNavigate('doctor-register')}>
            Register as Doctor
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl text-center mb-12">Why Choose BP Monitor AI?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6">
            <Activity className="size-12 text-blue-600 mb-4" />
            <h3 className="text-xl mb-2">Continuous Tracking</h3>
            <p className="text-muted-foreground">
              Monitor blood pressure trends with IoT integration or manual entry
            </p>
          </Card>
          <Card className="p-6">
            <Shield className="size-12 text-green-600 mb-4" />
            <h3 className="text-xl mb-2">Doctor Supervision</h3>
            <p className="text-muted-foreground">
              All AI suggestions validated by qualified medical professionals
            </p>
          </Card>
          <Card className="p-6">
            <TrendingUp className="size-12 text-purple-600 mb-4" />
            <h3 className="text-xl mb-2">AI Insights</h3>
            <p className="text-muted-foreground">
              Personalized recommendations based on your complete health history
            </p>
          </Card>
          <Card className="p-6">
            <Users className="size-12 text-orange-600 mb-4" />
            <h3 className="text-xl mb-2">Multi-Doctor Support</h3>
            <p className="text-muted-foreground">
              Connect with up to 4 doctors for comprehensive care
            </p>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16 bg-white rounded-lg my-8">
        <h2 className="text-3xl text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="size-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl text-blue-600">
              1
            </div>
            <h3 className="text-xl mb-2">Track Your BP</h3>
            <p className="text-muted-foreground">
              Enter readings manually or connect IoT devices for automatic tracking
            </p>
          </div>
          <div className="text-center">
            <div className="size-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl text-purple-600">
              2
            </div>
            <h3 className="text-xl mb-2">Get AI Suggestions</h3>
            <p className="text-muted-foreground">
              Receive personalized lifestyle and medication recommendations
            </p>
          </div>
          <div className="text-center">
            <div className="size-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl text-green-600">
              3
            </div>
            <h3 className="text-xl mb-2">Doctor Approval</h3>
            <p className="text-muted-foreground">
              Your doctor reviews and approves all AI-generated advice
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 BP Monitor AI. For prototype and development purposes only.</p>
          <p className="text-sm mt-2">Not for production use with real medical data. Consult healthcare professionals for medical advice.</p>
        </div>
      </footer>
    </div>
  );
}
