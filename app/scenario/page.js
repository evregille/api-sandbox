import Scenario from "../../components/scenario/Scenario";
import { getServerSession } from "next-auth";
import  authOptions from "../../app/lib/configs/auth/authOptions";

export default async function Page() {
  const session = await getServerSession(authOptions);
  if(session && session.user){
    return (
      <Scenario /> 
    );
  }
  else return ;
}
