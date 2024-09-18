import Scenario from "../../../components/scenario/Scenario";
import { getServerSession } from "next-auth";
import  authOptions from "../../../app/lib/configs/auth/authOptions";

export default async function LoadScenario({ params }) {
  const session = await getServerSession(authOptions);
  if(session && session.user){
    return (
      <Scenario 
        initScenario={ { properties: { title: decodeURIComponent(params.key_scenario)}, blocks: [ {} ]} } 
      />
    );
  }
  else {
    return ;
  }
  
}