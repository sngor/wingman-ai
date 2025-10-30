export type Theme = {
  name: string;
  label: string;
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    popover: string;
    popoverForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    accentForeground: string;
    destructive: string;
    destructiveForeground: string;
    border: string;
    input: string;
    ring: string;
  };
};

export const themes: Theme[] = [
  {
    name: 'dark',
    label: 'Default',
    colors: {
      background: '220 13% 13%',
      foreground: '210 40% 98%',
      card: '215 39% 23%',
      cardForeground: '210 40% 98%',
      popover: '220 13% 13%',
      popoverForeground: '210 40% 98%',
      primary: '211 49% 28%',
      primaryForeground: '210 40% 98%',
      secondary: '215 39% 23%',
      secondaryForeground: '210 40% 98%',
      muted: '215 39% 23%',
      mutedForeground: '215 20.2% 65.1%',
      accent: '36 100% 50%',
      accentForeground: '210 40% 98%',
      destructive: '0 63% 31%',
      destructiveForeground: '210 40% 98%',
      border: '215 39% 23%',
      input: '215 39% 23%',
      ring: '36 100% 50%',
    },
  },
  {
    name: 'light',
    label: 'Starlight',
    colors: {
      background: '0 0% 100%',
      foreground: '222.2 84% 4.9%',
      card: '0 0% 100%',
      cardForeground: '222.2 84% 4.9%',
      popover: '0 0% 100%',
      popoverForeground: '222.2 84% 4.9%',
      primary: '222.2 47.4% 11.2%',
      primaryForeground: '210 40% 98%',
      secondary: '210 40% 96.1%',
      secondaryForeground: '222.2 47.4% 11.2%',
      muted: '210 40% 96.1%',
      mutedForeground: '215.4 16.3% 46.9%',
      accent: '210 40% 96.1%',
      accentForeground: '222.2 47.4% 11.2%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '214.3 31.8% 91.4%',
      input: '214.3 31.8% 91.4%',
      ring: '222.2 84% 4.9%',
    },
  },
  {
    name: 'concorde',
    label: 'Concorde',
    colors: {
      background: '224 71% 4%',
      foreground: '210 40% 98%',
      card: '222 47% 11%',
      cardForeground: '210 40% 98%',
      popover: '224 71% 4%',
      popoverForeground: '210 40% 98%',
      primary: '210 40% 98%',
      primaryForeground: '222 47% 11%',
      secondary: '217 33% 17%',
      secondaryForeground: '210 40% 98%',
      muted: '217 33% 17%',
      mutedForeground: '215 20% 65%',
      accent: '173 97% 39%',
      accentForeground: '224 71% 4%',
      destructive: '0 63% 31%',
      destructiveForeground: '210 40% 98%',
      border: '217 33% 17%',
      input: '217 33% 17%',
      ring: '173 97% 39%',
    },
  },
  {
    name: 'stealth',
    label: 'Stealth',
    colors: {
      background: '0 0% 3%',
      foreground: '0 0% 98%',
      card: '0 0% 9%',
      cardForeground: '0 0% 98%',
      popover: '0 0% 3%',
      popoverForeground: '0 0% 98%',
      primary: '0 0% 80%',
      primaryForeground: '0 0% 9%',
      secondary: '0 0% 15%',
      secondaryForeground: '0 0% 98%',
      muted: '0 0% 15%',
      mutedForeground: '0 0% 64%',
      accent: '0 0% 98%',
      accentForeground: '0 0% 9%',
      destructive: '0 63% 31%',
      destructiveForeground: '0 0% 98%',
      border: '0 0% 15%',
      input: '0 0% 15%',
      ring: '0 0% 80%',
    },
  },
];
