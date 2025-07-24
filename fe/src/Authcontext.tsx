/* eslint-disable @typescript-eslint/no-unused-vars */
// context/AuthContext.tsx
"use client"
import {
    createContext, 
    useContext, 
    useState, 
    ReactNode, 
    useEffect, 
} from 'react';
import { useRouter } from 'next/navigation';

import axios from "axios";
import dotenv from 'dotenv';
dotenv.config()
const apiurl = process.env.NEXT_PUBLIC_API_URL;

type AuthContextType = {
  canadd:boolean;
  user: M_user|null;
  admin: M_nhanvien|undefined;
  login: () => void;
  logout: () => void;
  checkuser:()=> void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {

    const [user, setuser] = useState(null);
    const [admin, setadmin] = useState<M_nhanvien|undefined>(undefined);

    const [canadd, setcanadd] = useState<boolean>(true);
    
    const checkuser = async()=>{
        const jwt = localStorage.getItem('JWT')
        try {
            const a = await axios.get(`${apiurl}/user/check`,{
                headers:{
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${jwt}`
                }
            })
            if(a.status!=200){setcanadd(false)}

            if(['admin','admin_zone'].includes(a.data.role)){
                //admin 
                setadmin(a.data)
            }else{
                //user | kol
                setuser(a.data)
                if(a.data.role=='user'){
                    setcanadd(false)
                }
            }
            return;
        } catch (error){
            setcanadd(false)
        }
    }

    const login = () => {
        checkuser()
    };
    
    const logout = async() => {
        localStorage.removeItem('JWT')
        setadmin(undefined)
        setuser(null)
        await checkuser()
    };
    // const Mount=async()=>{
    //     await checkuser()
    // }
    
    useEffect(()=>{
        // Mount()
        (async()=>{
            await checkuser()
            console.log(123);
            
        })()
    },[])

    return (
        <AuthContext.Provider value={{ canadd, user, admin, login, logout, checkuser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
