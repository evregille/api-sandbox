import classes from './BlockNavBar.module.css';
import Icon from '../../icon/Icon';
import Toolttip from  '../../tooltip/Tooltip';

export default function BlockNavBar({ deleteBlock, duplicateBlock, blockIndex, exportCurlCommand }){
    return(
        <nav className={classes.navbar}>
            <div className={classes.navLeft}>Block {blockIndex}</div>
            <div className={classes.navRight}>
                <Toolttip tooltipText={"Copy CURL Cmd"}><Icon onClickMethod = {(e) => exportCurlCommand(e, blockIndex)} iconClassName={"fa fa-fw fa-code"} /></Toolttip>
                <Toolttip tooltipText={"Delete API Request"}><Icon onClickMethod = {(e) => deleteBlock(e, blockIndex)} iconClassName={"fa fa-fw fa-trash"} /></Toolttip>
                <Toolttip tooltipText={"Duplicate"}><Icon onClickMethod = {(e) => duplicateBlock(e, blockIndex)} iconClassName={"fa fa-fw fa-copy"} /></Toolttip>
            </div>
        </nav>
    )
}