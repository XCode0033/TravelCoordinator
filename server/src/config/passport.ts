import passport from 'passport'
import { Strategy as GoogleStrategy} from "passport-google-oauth20";
import type { Profile, VerifyCallback } from "passport-google-oauth20";
import { pool } from './db.js';

export async function findOrCreateGoogleUser(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback
) {
    try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
            return done(new Error('Google account has no email'));
        }

        const existing = await pool.query(
            `SELECT user_id, email, display_name FROM users WHERE email = $1`,
            [email]
        );

        if (existing.rows[0]) {
            return done(null, existing.rows[0]);
        }

        const created = await pool.query(
            `INSERT INTO users (email, password_hash, display_name)
            VALUES ($1, NULL, $2)
            RETURNING user_id, email, display_name`,
            [email, profile.displayName]
        );

        return done(null, created.rows[0]);
    } catch (err) {
        return done(err as Error);
    }
}

passport.use(new GoogleStrategy({
    clientID:process.env.GOOGLE_CLIENT_ID!,
    clientSecret:process.env.GOOGLE_CLIENT_SECRET!,
    callbackURL:"/api/auth/google/callback"
},
    findOrCreateGoogleUser
))


