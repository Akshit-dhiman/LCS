-- LiveCodeShare Database Schema
-- Create users profile table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create rooms table
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  language text not null default 'javascript',
  is_public boolean default false,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create user_rooms table for role-based permissions
create table if not exists public.user_rooms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, room_id)
);

-- Create documents table for storing code content
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  filename text not null,
  content text default '',
  language text not null default 'javascript',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(room_id, filename)
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.user_rooms enable row level security;
alter table public.documents enable row level security;

-- Profiles policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Rooms policies
create policy "Users can view rooms they have access to"
  on public.rooms for select
  using (
    is_public = true or 
    owner_id = auth.uid() or 
    exists (
      select 1 from public.user_rooms 
      where room_id = rooms.id and user_id = auth.uid()
    )
  );

create policy "Users can create rooms"
  on public.rooms for insert
  with check (auth.uid() = owner_id);

create policy "Room owners can update their rooms"
  on public.rooms for update
  using (auth.uid() = owner_id);

create policy "Room owners can delete their rooms"
  on public.rooms for delete
  using (auth.uid() = owner_id);

-- User rooms policies
create policy "Users can view their room memberships"
  on public.user_rooms for select
  using (
    user_id = auth.uid() or 
    exists (
      select 1 from public.rooms 
      where id = room_id and owner_id = auth.uid()
    )
  );

create policy "Room owners can manage memberships"
  on public.user_rooms for all
  using (
    exists (
      select 1 from public.rooms 
      where id = room_id and owner_id = auth.uid()
    )
  );

-- Documents policies
create policy "Users can view documents in accessible rooms"
  on public.documents for select
  using (
    exists (
      select 1 from public.rooms r
      left join public.user_rooms ur on r.id = ur.room_id
      where r.id = room_id and (
        r.is_public = true or
        r.owner_id = auth.uid() or
        (ur.user_id = auth.uid())
      )
    )
  );

create policy "Users with editor/owner role can modify documents"
  on public.documents for all
  using (
    exists (
      select 1 from public.rooms r
      left join public.user_rooms ur on r.id = ur.room_id
      where r.id = room_id and (
        r.owner_id = auth.uid() or
        (ur.user_id = auth.uid() and ur.role in ('owner', 'editor'))
      )
    )
  );
