import { JSONEditor } from "vanilla-jsoneditor";
import { useEffect, useRef } from "react";
import classes from  "./CodeEditor.module.css";
import './jse-theme-dark.css';

export default function CodeEditor(props) {
  const refContainer = useRef(null);
  const refEditor = useRef(null);

  useEffect(() => {
    // create editor
    refEditor.current = new JSONEditor({
      target: refContainer.current,
      props: {}
    });

    return () => {
      // destroy editor
      if (refEditor.current) {
        refEditor.current.destroy();
        refEditor.current = null;
      }
    };
  }, []);

  // update props
  useEffect(() => {
    if (refEditor.current) {
      refEditor.current.updateProps(props);
    }
  }, [props]);

  return <div className={`${classes.jsoneditor} jse-theme-dark`} ref={refContainer}></div>;
}
