import Image from 'next/image';
import { Search, ShoppingCart, Bike } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const steps = [
  {
    icon: Search,
    title: "1. Discover & Choose",
    description: "Explore a variety of local vendors and find the food you're craving. Add your favorite dishes to the cart.",
    image: PlaceHolderImages.find(img => img.id === 'how-it-works-1')
  },
  {
    icon: ShoppingCart,
    title: "2. Place Your Order",
    description: "Easily place your order with secure online payment. The vendor will start preparing your meal right away.",
    image: PlaceHolderImages.find(img => img.id === 'how-it-works-2')
  },
  {
    icon: Bike,
    title: "3. Track & Enjoy",
    description: "Follow your order's journey in real-time from the kitchen to your door. Get ready to enjoy a delicious local meal!",
    image: PlaceHolderImages.find(img => img.id === 'how-it-works-3')
  }
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-32 bg-secondary">
      <div className="container">
        <div className="text-center">
          <h2 className="font-headline text-3xl font-bold sm:text-4xl">
            Get Your Meal in 3 Easy Steps
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            From craving to comfort, we make ordering local food simple and delightful.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-8">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                {step.image && (
                   <Image
                    src={step.image.imageUrl}
                    alt={step.image.description}
                    width={300}
                    height={300}
                    className="rounded-full shadow-lg object-cover w-[250px] h-[250px]"
                    data-ai-hint={step.image.imageHint}
                  />
                )}
                 <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground p-4 rounded-full border-4 border-secondary">
                  <step.icon className="h-8 w-8" />
                </div>
              </div>
              <h3 className="mt-4 font-headline text-xl font-bold">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
