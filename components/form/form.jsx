import classes from './form.module.css';

export function Select({ label, selectedValue, onChangeMethod, options, id}){
    return (
        <div className={classes.container}>
            <Label>{label}</Label>
            <select 
                name={id} 
                id={id}
                value={ selectedValue }
                onChange={ onChangeMethod }
            >
                <option value={""}></option>
                {options.map((o, idx) => {
                    return(
                        <option key={idx} value={o}>{o}</option>
                    )
                })}
            </select>
        </div>
    )
}

export function Label({ children }){
    return (
        <div className={classes.container}>
            <label>{children}</label>
        </div>)
}

export function Input({ label, selectedValue, onChangeMethod, id, type, countRows}){
    return (
        <div className={classes.container}>
             <Label>{label}</Label>
            {
                countRows && <textarea 
                    name={id}
                    id={id}
                    value={ selectedValue }
                    onChange={ onChangeMethod }
                    row= {countRows}
                />
            }
            { 
                !countRows && <input 
                    name={id}
                    id={id}
                    value={ selectedValue }
                    onChange={ onChangeMethod }
                    type= { type ? type : 'text'}
                />
            
            }
             
        </div>
    )
}

export function CheckBoxList({list, onClickCheckBox}){
    return(
        <div>
            {list && list.map((l, idx) => {
                return (
                    <CheckBox 
                        key={idx} 
                        id={l.value} 
                        value={l.value}
                        checked={l.checked} 
                        required={l.required}
                        onClickCheckBox={onClickCheckBox}
                    />
                );
            })}
        </div>
    )
}

function CheckBox({id, value, checked, required, onClickCheckBox}){
    return (
        <div>
            <input 
                type="checkbox" 
                id={id} 
                name={id} 
                value={value} 
                checked={checked} 
                onClick={onClickCheckBox}
                onChange = { () => {}}
            />
            <span className={classes.labelCheckbox}>{value} {required && <span className={classes.required}>(required)</span>}</span>
        </div>
       
    )
}