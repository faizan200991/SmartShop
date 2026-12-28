import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, doc, onAuthStateChanged, onSnapshot, DemoUser } from '../demoBackend';
import { UserProfile } from '../types';
interface AuthContextType { user: DemoUser | null; profile: UserProfile | null; loading: boolean; isAdmin: boolean }
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const AuthProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
 const [user,setUser]=useState<DemoUser|null>(null);
 const [profile,setProfile]=useState<UserProfile|null>(null);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{let stop=()=>{};const off=onAuthStateChanged(auth,u=>{stop();setUser(u);setProfile(null);if(u) stop=onSnapshot(doc(db,'users',u.uid),s=>{setProfile(s.exists()?s.data() as UserProfile:null);setLoading(false);});else setLoading(false);});return ()=>{off();stop();};},[]);
 return <AuthContext.Provider value={{user,profile,loading,isAdmin:profile?.isAdmin===true}}>{children}</AuthContext.Provider>;
};
export const useAuth=()=>{const ctx=useContext(AuthContext);if(!ctx)throw new Error('AuthProvider required');return ctx;};
