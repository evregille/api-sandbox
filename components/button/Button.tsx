import classes from './Button.module.css'

export default function Button({ onClickMethod, children}) {
    return(
        <button className={classes.button} onClick={onClickMethod}>{children}</button>
    )
}