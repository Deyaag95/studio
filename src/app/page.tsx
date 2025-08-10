
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Wrench, BarChart2 } from 'lucide-react';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="container mx-auto flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <Wrench className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline">ActionLog</h1>
        </div>
        <nav>
          <Link href="/login" passHref>
            <Button>Login</Button>
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="container mx-auto text-center py-20 px-4">
          <h2 className="text-5xl font-bold mb-4">Streamline Your Maintenance Workflow</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            ActionLog is a robust maintenance management app for recording and tracking company repair actions with ease and efficiency.
          </p>
          <Link href="/login" passHref>
            <Button size="lg">Get Started</Button>
          </Link>
        </section>

        {/* Features Section */}
        <section className="bg-muted py-20">
          <div className="container mx-auto px-4">
            <h3 className="text-3xl font-bold text-center mb-12">Key Features</h3>
            <div className="grid md:grid-cols-3 gap-8">
              <Card>
                <CardHeader className="items-center">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <Wrench className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Log Actions Effortlessly</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                  Quickly log new maintenance tasks, assign them to equipment, and track their status from "Pending" to "Done".
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="items-center">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <BarChart2 className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Visualize Your Data</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                  An interactive chart provides an at-a-glance overview of maintenance activity, helping you spot trends.
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="items-center">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <CheckCircle className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="mt-4">AI-Powered Insights</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                  Leverage AI to generate summaries of maintenance history for any piece of equipment, identifying recurring issues.
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Image Showcase */}
        <section className="container mx-auto py-20 px-4 text-center">
          <h3 className="text-3xl font-bold text-center mb-8">Use Cases</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-xl font-semibold mb-4">Factory Maintenance</h4>
              <Image 
                src="https://f.top4top.io/p_35098bpm71.png"
                alt="Description for use case 1"
                width={600}
                height={400}
                className="rounded-lg border shadow-lg"
                data-ai-hint="factory maintenance"
              />
            </div>
            <div>
              <h4 className="text-xl font-semibold mb-4">Fleet Management</h4>
              <Image 
                src="https://g.top4top.io/p_3509wd2a42.png"
                alt="Description for use case 2"
                width={600}
                height={400}
                className="rounded-lg border shadow-lg"
                data-ai-hint="fleet management"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-muted py-6">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} ActionLog.Deyaag95. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
