import Scenario from "../../components/scenario/Scenario";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";

export default async function Page() {
  const session = await getServerSession(authOptions);
  if(session && session.user){
    return (
      <Scenario /> 
    );
  }
  else return ;
}
