import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      'https://helyorqujawlniramfnw.supabase.co',
      'sb_publishable_uDWZbqpYh-8xxs1JMxCahg_Q_Xify96'
    );
  }

  get client() {
    return this.supabase;
  }
}
