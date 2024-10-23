import  authOptions from "./configs/auth/authOptions";
import { getServerSession } from 'next-auth';

const {DEV_ENV} = process.env;

export const getSession = async () => {
   return (DEV_ENV) ? { user: {name: "dev-user" } } : await getServerSession(authOptions)
}