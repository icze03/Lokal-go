import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, User } from 'lucide-react';

const mockPost = {
    slug: 'top-5-food-delivery-trends-in-2024',
    title: 'Top 5 Food Delivery Trends in 2024',
    excerpt: 'From AI-powered recommendations to sustainable packaging, discover the trends shaping the future of food delivery.',
    author: 'Jane Doe',
    authorAvatar: 'https://i.pravatar.cc/40?u=a042581f4e29026704d',
    imageId: 'blog-2',
    date: 'October 26, 2024',
    content: `
<p>The food delivery landscape is constantly evolving, driven by technological innovation and changing consumer expectations. As we move through 2024, several key trends are emerging that are set to redefine how we order, receive, and enjoy our food. Here are the top 5 trends to watch.</p>

<h3 class="font-headline text-2xl font-bold mt-8 mb-4">1. Hyper-Personalization with AI</h3>
<p>Artificial intelligence is no longer just for tech giants. Food delivery platforms are now leveraging AI to offer hyper-personalized experiences. This goes beyond remembering your last order. AI algorithms analyze your order history, preferences, time of day, and even the weather to suggest meals you're likely to love. Expect more "You might also like" sections that are scarily accurate.</p>

<h3 class="font-headline text-2xl font-bold mt-8 mb-4">2. The Rise of Subscription Models</h3>
<p>Tired of delivery fees? So is everyone else. That's why subscription models are gaining traction. For a flat monthly fee, services like "LokalGo Plus" could offer unlimited free deliveries, exclusive deals from top vendors, and early access to new restaurant launches. This model builds customer loyalty and provides predictable revenue for platforms.</p>

<h3 class="font-headline text-2xl font-bold mt-8 mb-4">3. Sustainability is No Longer an Option</h3>
<p>Eco-conscious consumers are demanding more sustainable practices. This means a shift towards compostable or reusable packaging, carbon-neutral deliveries through electric vehicles, and partnerships with vendors who prioritize locally sourced ingredients. Platforms that champion sustainability will win the hearts (and wallets) of a growing market segment.</p>

<h3 class="font-headline text-2xl font-bold mt-8 mb-4">4. "Grocerants" and Meal Kits</h3>
<p>The line between grocery stores and restaurants is blurring. More grocery stores are offering restaurant-quality prepared meals for delivery, a trend known as "grocerants." Additionally, meal kits from favorite local eateries are becoming popular, providing a fun, interactive cooking experience at home with all the convenience of delivery.</p>

<h3 class="font-headline text-2xl font-bold mt-8 mb-4">5. The Integration of Robotics and Drones</h3>
<p>While still in its early stages, automated delivery is on the horizon. Expect to see more pilot programs featuring delivery robots on college campuses and drone deliveries in suburban areas. These technologies promise faster, more efficient, and potentially cheaper delivery options in the near future, revolutionizing the "last mile" of food delivery.</p>
`
};


export default function BlogPostPage({ params }: { params: { slug: string } }) {
    const post = mockPost; // In a real app, you'd fetch this based on params.slug
    const image = PlaceHolderImages.find(p => p.id === post.imageId);
    
    return (
        <article className="container max-w-4xl mx-auto py-12 px-4">
            <header className="mb-8">
                <h1 className="font-headline text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>
                <div className="flex items-center space-x-4 text-muted-foreground text-sm">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={post.authorAvatar} />
                            <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>{post.author}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{post.date}</span>
                    </div>
                </div>
            </header>

            {image && (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-8">
                    <Image 
                        src={image.imageUrl}
                        alt={post.title}
                        fill
                        className="object-cover"
                        data-ai-hint={image.imageHint}
                        priority
                    />
                </div>
            )}

            <div 
                className="prose dark:prose-invert max-w-none text-foreground/90"
                dangerouslySetInnerHTML={{ __html: post.content }}
            />
        </article>
    );
}
