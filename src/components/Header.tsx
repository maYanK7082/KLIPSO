'use client';
import React from 'react';
import { Button } from './ui/button';
import { cn } from '../lib/utils';
import { MenuToggleIcon } from './ui/menu-toggle-icon';
import { createPortal } from 'react-dom';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from './ui/navigation-menu';
import { useTheme, useLanguage } from '../App';

type LinkItem = {
    title: string;
    href: string;
    description?: string;
};

export function Header({ 
    currentView, 
    setCurrentView, 
    isLoggedIn, 
    setIsLoggedIn 
}: { 
    currentView: string, 
    setCurrentView: (view: string) => void, 
    isLoggedIn: boolean, 
    setIsLoggedIn: (logged: boolean) => void 
}) {
    const [open, setOpen] = React.useState(false);
    const { translations } = useLanguage();

    const handleLogout = () => {
        setIsLoggedIn(false);
        setCurrentView('landing');
    };

    React.useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    return (
        <header
            className={cn(
                'fixed top-0 left-0 right-0 z-50 w-full border-b border-transparent transition-all duration-300',
                'bg-white/95 backdrop-blur-xl shadow-lg', // Always visible styling
                {
                    // Smooth hide/show animation controlled by App.jsx
                    'translate-y-0 opacity-100 visible': true,
                }
            )}
        >
            <nav className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
                <div className="flex items-center gap-5">
                    <a 
                        href="#" 
                        className="hover:bg-accent rounded-md p-2" 
                        onClick={(e) => {
                            e.preventDefault();
                            setCurrentView('landing');
                        }}
                    >
                        <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-sm">K</span>
                        </div>
                    </a>
                    
                    <NavigationMenu className="hidden md:flex">
                        <NavigationMenuList>
                            {currentView === 'landing' && (
                                <>
                                    <NavigationMenuItem>     
                                        <NavigationMenuLink className="px-4" asChild>
                                            <a 
                                                href="#" 
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setCurrentView('editor');
                                                }} 
                                                className="hover:bg-accent rounded-md p-2"
                                            >
                                                {translations.nav.editor}
                                            </a>
                                        </NavigationMenuLink>
                                    </NavigationMenuItem>
                                    <NavigationMenuItem>
                                        <NavigationMenuLink className="px-4" asChild>
                                            <a 
                                                href="#" 
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setCurrentView('viral-clips');
                                                }} 
                                                className="hover:bg-accent rounded-md p-2"
                                            >
                                                {translations.nav.viralClips}
                                            </a>
                                        </NavigationMenuLink>
                                    </NavigationMenuItem>    
                                    <NavigationMenuItem>
                                        <NavigationMenuLink className="px-4" asChild>
                                            <a href="#features" className="hover:bg-accent rounded-md p-2">
                                                {translations.nav.features}
                                            </a>
                                        </NavigationMenuLink>
                                    </NavigationMenuItem>
                                    <NavigationMenuItem>
                                        <NavigationMenuLink className="px-4" asChild>
                                            <a href="#pricing" className="hover:bg-accent rounded-md p-2">
                                                {translations.nav.pricing}
                                            </a>
                                        </NavigationMenuLink>
                                    </NavigationMenuItem>
                                </>
                            )}
                            {currentView !== 'landing' && (
                                <NavigationMenuItem>
                                    <NavigationMenuLink className="px-4" asChild>
                                        <a 
                                            href="#" 
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentView('landing');
                                            }} 
                                            className="hover:bg-accent rounded-md p-2"
                                        >
                                            {translations.nav.home}
                                        </a>
                                    </NavigationMenuLink>
                                </NavigationMenuItem>
                            )}
                        </NavigationMenuList>
                    </NavigationMenu>
                </div>
                
                <div className="hidden items-center gap-2 md:flex">
                    {!isLoggedIn ? (
                        <>
                            <Button 
                                variant="outline" 
                                onClick={() => setCurrentView('login')}
                            >
                                {translations.nav.login || 'Login'}
                            </Button>
                            <Button 
                                onClick={() => setCurrentView('signup')}
                            >
                                Sign Up
                            </Button>
                        </>
                    ) : (
                        <Button variant="outline" onClick={handleLogout}>
                            {translations.nav.logout || 'Logout'}
                        </Button>
                    )}
                </div>
                
                <Button
                    size="icon"
                    variant="outline"
                    onClick={() => setOpen(!open)}
                    className="md:hidden"
                    aria-expanded={open}
                    aria-controls="mobile-menu"
                    aria-label="Toggle menu"
                >
                    <MenuToggleIcon open={open} className="size-5" duration={300} />
                </Button>
            </nav>
            
            <MobileMenu open={open} className="flex flex-col justify-between gap-2 overflow-y-auto">
                <NavigationMenu className="max-w-full">
                    <div className="flex w-full flex-col gap-y-2">
                        {currentView === 'landing' && (
                            <>
                                <span className="text-sm">Navigation</span>
                                <NavigationMenuLink asChild>
                                    <a 
                                        href="#" 
                                        onClick={() => { 
                                            setCurrentView('editor'); 
                                            setOpen(false); 
                                        }} 
                                        className="flex p-2 hover:bg-accent flex-row rounded-md items-center gap-x-2"
                                    >
                                        <span className="font-medium">{translations.nav.editor}</span>
                                    </a>
                                </NavigationMenuLink>
                                <NavigationMenuLink asChild>
                                    <a 
                                        href="#" 
                                        onClick={() => { 
                                            setCurrentView('viral-clips'); 
                                            setOpen(false); 
                                        }} 
                                        className="flex p-2 hover:bg-accent flex-row rounded-md items-center gap-x-2"
                                    >
                                        <span className="font-medium">{translations.nav.viralClips}</span>
                                    </a>
                                </NavigationMenuLink>
                                <NavigationMenuLink asChild>
                                    <a href="#features" className="flex p-2 hover:bg-accent flex-row rounded-md items-center gap-x-2">
                                        <span className="font-medium">{translations.nav.features}</span>
                                    </a>
                                </NavigationMenuLink>
                                <NavigationMenuLink asChild>
                                    <a href="#pricing" className="flex p-2 hover:bg-accent flex-row rounded-md items-center gap-x-2">
                                        <span className="font-medium">{translations.nav.pricing}</span>
                                    </a>
                                </NavigationMenuLink>
                            </>
                        )}
                        {currentView !== 'landing' && (
                            <NavigationMenuLink asChild>
                                <a 
                                    href="#" 
                                    onClick={() => { 
                                        setCurrentView('landing'); 
                                        setOpen(false); 
                                    }} 
                                    className="flex p-2 hover:bg-accent flex-row rounded-md items-center gap-x-2"
                                >
                                    <span className="font-medium">{translations.nav.home}</span>
                                </a>
                            </NavigationMenuLink>
                        )}
                    </div>
                </NavigationMenu>
                <div className="flex flex-col gap-2">
                    {!isLoggedIn ? (
                        <>
                            <Button 
                                variant="outline" 
                                className="w-full bg-transparent" 
                                onClick={() => { 
                                    setCurrentView('login'); 
                                    setOpen(false); 
                                }}
                            >
                                {translations.nav.login || 'Login'}
                            </Button>
                            <Button 
                                className="w-full" 
                                onClick={() => { 
                                    setCurrentView('signup'); 
                                    setOpen(false); 
                                }}
                            >
                                Sign Up
                            </Button>
                        </>
                    ) : (
                        <Button 
                            variant="outline" 
                            className="w-full bg-transparent" 
                            onClick={() => { 
                                handleLogout(); 
                                setOpen(false); 
                            }}
                        >
                            {translations.nav.logout || 'Logout'}
                        </Button>
                    )}
                </div>
            </MobileMenu>
        </header>
    );
}

// MobileMenu component (unchanged)
type MobileMenuProps = React.ComponentProps<'div'> & {
    open: boolean;
};

function MobileMenu({ open, children, className, ...props }: MobileMenuProps) {
    if (!open || typeof window === 'undefined') return null;

    return createPortal(
        <div
            id="mobile-menu"
            className={cn(
                'bg-background/95 supports-[backdrop-filter]:bg-background/50 backdrop-blur-lg',
                'fixed top-14 right-0 bottom-0 left-0 z-40 flex flex-col overflow-hidden border-y md:hidden',
            )}
        >
            <div
                data-slot={open ? 'open' : 'closed'}
                className={cn(
                    'data-[slot=open]:animate-in data-[slot=open]:zoom-in-97 ease-out',
                    'size-full p-4',
                    className,
                )}
                {...props}
            >
                {children}
            </div>
        </div>,
        document.body,
    );
}

export default Header;
