import classes from './Icon.module.css';

export default function Icon({ onClickMethod, iconClassName, iconSize}){
    return(
        <a className={`${classes.icon}${iconSize ? ` ${classes[iconSize]}` : ` ${classes.large}`}`} onClick={onClickMethod}>
            <i className={iconClassName}>
            </i>
        </a>
    )
}