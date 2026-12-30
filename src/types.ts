export interface GenomeUser {
  id: string;
  name: string;
  email: string;
  created_at: Date;
}

export interface Character {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  created_at: Date;
  updated_at: Date;
}

export interface Activity {
  id: string;
  owner_id: string;
  character_id: string;
  title: string;
  description: string;
  activity_date: Date;
  created_at: Date;
  updated_at: Date;
}

export type ActiveView = 'dashboard' | 'characters' | 'activity-log';

export interface CharacterFormInput {
  name: string;
  description: string;
}

export interface ActivityFormInput {
  character_id: string;
  title: string;
  description: string;
  activity_date: Date;
}
