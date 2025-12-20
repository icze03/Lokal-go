import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Store, Bike, CheckCircle } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const featuresData = [
  {
    role: "For Customers",
    title: "Your Local Food Scene, Unlocked",
    icon: Users,
    image: PlaceHolderImages.find(img => img.id === 'feature-customer'),
    points: [
      "Discover hidden gems and local favorites.",
      "Easy ordering and secure payments.",
      "Track your delivery in real-time."
    ]
  },
  {
    role: "For Vendors",
    title: "Grow Your Business with Us",
    icon: Store,
    image: PlaceHolderImages.find(img => img.id === 'feature-vendor'),
    points: [
      "Set up your digital storefront in minutes.",
      "Manage products, orders, and inventory effortlessly.",
      "Gain AI-powered insights from customer reviews."
    ]
  },
  {
    role: "For Riders",
    title: "Ride, Earn, and Be Your Own Boss",
    icon: Bike,
    image: PlaceHolderImages.find(img => img.id === 'feature-rider'),
    points: [
      "Flexible hours that fit your schedule.",
      "Browse and accept orders on-the-go.",
      "Track your earnings and get paid fast."
    ]
  }
];

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-32">
      <div className="container">
        <div className="text-center">
          <h2 className="font-headline text-3xl font-bold sm:text-4xl">
            A Platform for Everyone
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            Whether you're craving your next meal, running a food business, or delivering happiness, LokalGo has you covered.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featuresData.map((feature, index) => (
            <Card key={index} className="flex flex-col overflow-hidden transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
              {feature.image && (
                <div className="aspect-w-16 aspect-h-9">
                  <Image
                    src={feature.image.imageUrl}
                    alt={feature.image.description}
                    width={600}
                    height={400}
                    className="object-cover w-full h-full"
                    data-ai-hint={feature.image.imageHint}
                  />
                </div>
              )}
              <CardHeader className="flex-row items-center gap-4">
                <div className="bg-primary/10 text-primary p-3 rounded-full">
                  <feature.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-primary">{feature.role}</p>
                  <CardTitle className="text-xl font-headline">{feature.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <ul className="space-y-3">
                  {feature.points.map((point, i) => (
                    <li key={i} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
