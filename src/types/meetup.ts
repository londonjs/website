export interface Organizer {
  name: string;
  role: string;
  company: string;
  twitter?: string;
  linkedin: string;
  website?: string;
  image: string;
}

export interface Sponsor {
  name: string;
  logo: string;
  url: string;
}

export interface Speaker {
  name: string;
  role?: string;
  photo?: string;
}

export interface CoSpeaker {
  name: string;
  role?: string;
  photo?: string;
}

export interface Host {
  name: string;
  logo?: string;
  url?: string;
}

export interface Talk {
  speaker: Speaker;
  coSpeakers?: CoSpeaker[];
  title: string;
}

export interface Location {
  venue: string;
  address: string;
  mapLink?: string;
}

export interface Meetup {
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  doorsTime?: string;
  host?: Host;
  location: Location;
  meetupUrl?: string;
  description: {
    markdown: string;
  };
  slug: string;
  status: 'upcoming' | 'past';
  talks?: Talk[];
  sponsors?: Sponsor[];
  organizers: Organizer[];
  refreshments: {
    description: string;
    markdown: boolean;
  };
  thingsToNote: {
    items: string[];
    markdown: boolean;
  };
  codeOfConductUrl: string;
}
