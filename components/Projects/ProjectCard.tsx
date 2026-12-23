import Image from 'next/image';
import { ChevronDown, Code, Play } from 'lucide-react';
import { Tilt } from '@/components/tilt';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { formatMonthYear } from '@/lib/date';
import type { Project } from '@/utils/contentfulClient';

const ProjectCard = ({ project }: { project: Project }) => {
  const { projectImage, title, projectDescription = '', githubLink, demoLink, techStack, date } = project;
  const formattedDate = date && formatMonthYear(date);
  const imageURL = `https:${projectImage.fields.file.url}`; //contentful formats the url without the protocol
  // The first sentence introduces the project; the rest folds away under "Details"
  const [intro] = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(projectDescription);
  const details = projectDescription.slice(intro?.segment.length).trim();
  return (
    <Tilt className='h-full'>
      <Card
        id={`project_${projectImage.sys.id}`}
        data-spotlight
        className='group h-full gap-0 overflow-hidden py-0 transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/5'>
        <a
          href={demoLink}
          target='_blank'
          rel='noreferrer'
          className='relative block aspect-video overflow-hidden border-b'>
          <Image
            src={imageURL}
            alt={title || ''}
            fill
            sizes='(min-width: 768px) 560px, 100vw'
            className='object-cover transition duration-500 group-hover:scale-[1.03]'
          />
        </a>
        <CardHeader className='pt-6'>
          {/* Title and date share a baseline, like the "Earlier work" cards */}
          <div className='flex items-baseline justify-between gap-3'>
            <h3 className='text-xl leading-tight font-semibold tracking-tight'>{title}</h3>
            {formattedDate && (
              <time dateTime={date} className='shrink-0 font-mono text-xs text-muted-foreground'>
                {formattedDate}
              </time>
            )}
          </div>
          <CardDescription className='text-base'>{intro?.segment}</CardDescription>
          {details && (
            <details className='group/details text-sm text-muted-foreground'>
              <Button asChild variant='ghost' size='xs' className='-ml-1.5 marker:hidden'>
                <summary>
                  Details<span className='sr-only'> about {title}</span>
                  <ChevronDown className='transition-transform group-open/details:rotate-180' />
                </summary>
              </Button>
              <p className='mt-1 leading-relaxed'>{details}</p>
            </details>
          )}
        </CardHeader>
        <CardContent className='flex flex-1 items-end pt-5'>
          {!!techStack?.length && (
            <ul className='flex flex-wrap gap-2'>
              {techStack.map((el) => (
                <li key={el}>
                  <Badge variant='secondary'>{el}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
        <CardFooter className='gap-3 py-6'>
          {demoLink && (
            <Button asChild className='rounded-full'>
              <a href={demoLink} target='_blank' rel='noreferrer'>
                <Play /> Live demo
              </a>
            </Button>
          )}
          {githubLink && (
            <Button variant='outline' asChild className='rounded-full'>
              <a href={githubLink} target='_blank' rel='noreferrer'>
                <Code /> Source
              </a>
            </Button>
          )}
        </CardFooter>
      </Card>
    </Tilt>
  );
};
export default ProjectCard;
