import classes from './BlockNavBar.module.css';
import Icon from '../../icon/Icon';

export default function BlockNavBar({ deleteBlock, duplicateBlock, blockIndex }){
    return(
        <nav className={classes.navbar}>
            <div className={classes.navLeft}>Block {blockIndex}</div>
            <div className={classes.navRight}>
                <Icon onClickMethod = {(e) => deleteBlock(e, blockIndex)} iconClassName={"fa fa-fw fa-trash"} />
                <Icon onClickMethod = {(e) => duplicateBlock(e, blockIndex)} iconClassName={"fa fa-fw fa-copy"} />
            </div>
        </nav>
    )
}