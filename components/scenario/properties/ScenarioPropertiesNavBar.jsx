import classes from './ScenarioPropertiesNavBar.module.css'
import Icon from '../../icon/Icon';

export default function ScenarioPropertiesNavBar({onClickSaveScenario, children}){
    return(
        <div className={classes.navbar}>
            <div className={classes.navLeft}>{children}</div>
            <div className={classes.navRight}>
                <Icon onClickMethod={()=>{onClickSaveScenario()}} iconClassName={"fa fa-fw fa-save"} /> 
                {/* <Icon onClickMethod={()=>{}} iconClassName={"fa fa-fw fa-trash"} /> 
                <Icon onClickMethod={()=>{}} iconClassName={"fa fa-fw fa-copy"} />  */}
            </div>
        </div>
    )
}