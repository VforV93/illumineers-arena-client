import * as React from 'react';
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
} from '../card';
import { cn } from '@/lib/utils';

export interface AppCardProps extends React.HTMLAttributes<HTMLDivElement> {
    title?: React.ReactNode;
    description?: React.ReactNode;
    footer?: React.ReactNode;
}

export const AppCard = React.forwardRef<HTMLDivElement, AppCardProps>(
    ({ className, title, description, footer, children, ...props }, ref) => (
        <Card ref={ref} className={cn(className)} {...props}>
            {(title ?? description) && (
                <CardHeader>
                    {title && <CardTitle>{title}</CardTitle>}
                    {description && (
                        <CardDescription>{description}</CardDescription>
                    )}
                </CardHeader>
            )}
            {children && <CardContent>{children}</CardContent>}
            {footer && <CardFooter>{footer}</CardFooter>}
        </Card>
    )
);
AppCard.displayName = 'AppCard';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
