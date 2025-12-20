import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';

const blogPosts = [
  {
    slug: 'top-5-food-delivery-trends-in-2024',
    title: 'Top 5 Food Delivery Trends in 2024',
    excerpt: 'From AI-powered recommendations to sustainable packaging, discover the trends shaping the future of food delivery.',
    author: 'Jane Doe',
    authorAvatar: 'https://i.pravatar.cc/40?u=a042581f4e29026704d',
    imageId: 'blog-2',
  },
  {
    slug: 'how-to-turn-your-passion-for-cooking-into-a-business',
    title: 'How to Turn Your Passion for Cooking into a Business',
    excerpt: 'A success story from a local vendor who started their journey with LokalGo and built a thriving enterprise.',
    author: 'John Smith',
    authorAvatar: 'https://i.pravatar.cc/40?u=a042581f4e29026705d',
    imageId: 'blog-3',
  },
  {
    slug: 'the-art-of-the-perfect-burger',
    title: 'The Art of the Perfect Burger: A Deep Dive',
    excerpt: 'We talk to three top-rated burger joints on LokalGo to uncover the secrets behind their mouth-watering creations.',
    author: 'Alex Johnson',
    authorAvatar: 'https://i.pravatar.cc/40?u=a042581f4e29026706d',
    imageId: 'blog-1',
  },
];

export default function BlogPage() {
  return (
    <div className="container py-16">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl font-bold sm:text-5xl">The LokalGo Blog</h1>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          Insights, stories, and tips from the world of local food.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {blogPosts.map((post) => {
          const image = PlaceHolderImages.find((img) => img.id === post.imageId);
          return (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
              <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1">
                {image && (
                  <div className="aspect-w-16 aspect-h-9">
                    <Image
                      src={image.imageUrl}
                      alt={image.description}
                      width={400}
                      height={300}
                      className="object-cover w-full h-full"
                      data-ai-hint={image.imageHint}
                    />
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-xl font-headline group-hover:text-primary transition-colors">{post.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground text-sm">{post.excerpt}</p>
                </CardContent>
                <CardFooter className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={post.authorAvatar} alt={post.author} />
                      <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{post.author}</span>
                  </div>
                  <div className="flex items-center text-sm font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Read More <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </CardFooter>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
