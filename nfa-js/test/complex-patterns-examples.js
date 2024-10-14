import {
    ARG_TYPE,
    parseFnArgs,
    fnHasCurlyBraces,
    trimCurlyBraces,
    escapeFunctionName } from './parse'
  import { convert } from './convert'
  import { generateFnArgs,
           makeUniqueSymbol,
           makeUniqueGlobalSymbol,
           DOMQL_ORIG_OBJ_VAR_NAME,
           DOMQL_ELEMENT_OBJ_VAR_NAME,
           CONTEXT_VAR_NAME } from './generate'
  import { newMitosisNode, addMitosisImport, makeDefaultForTemplateNode } from './mitosisIR'
  import * as reactUtils from './react-utils'
  import { isEmpty, stringify } from './utils'
  import { deepMerge } from '@domql/utils'
  import { RESERVED_JS_KEYWORDS_HMAP, DOMQL_STATE_METHOD_MAP } from './reserved'
  
  // Extract arguments as a single string from a given function string
  export function extractFnArgs(fnStr) {
    // args             -> capture
    // ----------------------------------
    // ({ arg1, arg2 }) -> "{ arg1, arg2 }"
    // ()               -> ""
    // (arg1, arg2)     -> "arg1, arg2"
    const argsResult = /^\s*(\(\s*(\{.*\})\s*\)|\(\s*(.*)\))\s*=>/.exec(fnStr)
    return argsResult[2] ?? argsResult[3] ?? ""
  }
  
  // Extract function body as a string from a given function string
  export function extractFnBody(fnStr) {
    // func body    -> capture
    // ------------------------
    // => ({ obj }) -> { obj }
    // => { stmt }  -> stmt
    // => stmt      -> stmt
    const bodyResult = /=>\s*(\(\s*(\{.*\})\s*\)|\{([\s\S]*)\}|([\s\S]*))\s*$/.exec(fnStr)
    return bodyResult[3] ?? bodyResult[2] ?? bodyResult[1] ?? bodyResult[4] ?? ""
  }
  
  // Extracts a function and returns its invocation string.
  // 'opts' object is optional. It can have the following fields:
  // {
  //   elementArgIndex: number // Which argument is the domql element object
  // }
  export function extractFunction(mitosisComponent, mitosisNode, fnName, fn, opts) {
    // Avoid collisions with js keywords
    if (RESERVED_JS_KEYWORDS_HMAP[fnName]) {
      fnName = `fn_${fnName}`
    }
  
    // NOTE: These only work on arrow functions
    // Parse the arguments
    const fnStr = fn.toString()
    const argsStr = extractFnArgs(fnStr)
    const argsStructure = parseFnArgs(argsStr)
  
    // Extract element object
    let elVarName = null
    if (argsStructure.length > 0) {
      elVarName = extractElementObject(mitosisComponent, mitosisNode)
    }
  
    // Args string to be used in the function declaration
    const declArgs = generateFnArgs(argsStructure)
  
    let fnBody = extractFnBody(fnStr)
  
    // Function body modifications for React
    if (mitosisComponent._desiredFormat === 'react') {
      // Import useState from react
      if (fnBody.match(/update\.state\(/))
        addMitosisImport(mitosisComponent.imports, 'useState', 'react')
  
      // Replace patterns like update.state({ active: ... }) with setActive(...)
      fnBody = reactUtils.replaceStateUpdate(fnBody)
    }
  
    // Add 'return' keyword if not present (this is a mitosis requirement)
    if (!fnBody.match(/return(\s+|[\(;\{\n\[])/)) {
      if (fnHasCurlyBraces(fnStr) || fnBody.match(/\n/)) {
        fnBody = `${fnBody}\nreturn;`
      } else {
        fnBody = `return ${fnBody}`
      }
    }
  
    // Update symbol table and make decl string
    const uniqueFnName = makeUniqueSymbol(
      mitosisComponent,
      fnName ? escapeFunctionName(fnName) : 'extfn'
    )
    const trimmedFnBody = trimCurlyBraces(fnBody)
    const mitosisFnDecl = `${uniqueFnName}(${declArgs}) {${trimmedFnBody}}`
  
    // Declare the function inside the mitosis component
    mitosisComponent.state[uniqueFnName] = {
      code: mitosisFnDecl,
      type: 'method',
    }
  
    let invocationArgs = declArgs
    if (mitosisComponent._desiredFormat === 'react' && elVarName) {
      // NOTE: Some functions take a DOM event 'ev' as the first arg
      const idx = (opts && opts.elementArgIndex) || 0
  
      // Use the element variable as first argument during invocation
      argsStructure[idx] = {
        identifiers: [{ name: elVarName, alias: null }],
        argType: ARG_TYPE.NORMAL
      }
  
      // Regenerate the arguments used during invocation
      invocationArgs = generateFnArgs(argsStructure)
    }
  
    // Return function invocation string
    return uniqueFnName + '(' + invocationArgs + ')'
  }
  
  export function extractContext(mitosisComponent, mitosisNode) {
    mitosisComponent._useContext = true
    addMitosisImport(mitosisComponent.imports, 'useContext', 'react')
    return CONTEXT_VAR_NAME
  }
  
  export function extractNode(mitosisComponent, mitosisNode) {
    if (!mitosisComponent || !mitosisNode) return null
  
    // Node already extracted
    if (mitosisNode._refVarName)
      return mitosisNode._refVarName
  
    // Save ref variable name
    mitosisNode._refVarName = makeUniqueSymbol(
      mitosisComponent,
      `ref_${mitosisNode._resolvedTag}`
    )
  
    // This writes <.. ref={varname} ..> in the html portion
    mitosisNode.bindings.ref = {
      code: mitosisNode._refVarName,
      type: 'single'
    }
  
    // This declares the variable in the component
    mitosisComponent.refs[mitosisNode._refVarName] = {
      argument: 'null'
    }
  
    // Import useRef from react
    addMitosisImport(mitosisComponent.imports, 'useRef', 'react')
  
    return `${mitosisNode._refVarName}.current`
  }
  
  export function extractState(mitosisComponent, mitosisNode) {
    if (!mitosisNode) return false
    if (mitosisNode._stateExtracted) return true
  
    // No dobj/state
    const dobj = mitosisNode._domqlObj
    if (!dobj) return false
    if (!dobj.state || isEmpty(dobj.state)) return false
    if (!dobj.__ref.__hasOwnState) return false
  
    const elVarName = extractElementObject(mitosisComponent, mitosisNode)
  
    // Extract all state obj properties
    const stateVars = []
    for (const k in dobj.state) {
      if (DOMQL_STATE_METHOD_MAP[k]) continue
  
      // Update symbol table to avoid collisions
      const varName = makeUniqueSymbol(mitosisComponent, k)
  
      // These entries will create useState() declarations
      mitosisComponent.state[varName] = {
        // TODO: nikoloza
        // Add props.check as given in the last video
        // React.useState(props.userId || 0)
        code: stringify(mitosisNode._domqlObj.state[k], 4),
        type: "property",
      }
  
      stateVars.push({ dobj: k, uniq: varName })
    }
    
    if (stateVars.length > 0) {
      addMitosisImport(mitosisComponent.imports, 'useState', 'react')
  
      // Replace dobj state vars with ones returned by useState()
      stateVars.forEach(v =>
        mitosisComponent._reactDecls.push(
          `${elVarName}.state.${v.dobj} = ${v.uniq}`))
    }
  
    mitosisNode._stateExtracted = true
    return true
  }
  
  // Create an object that is equivalent to 'element.parent' in domql
  export function extractParent(mitosisComponent, mitosisNode) {
    if (!mitosisNode) return null
  
    // Parent already extracted
    if (mitosisNode._parentVarName)
      return mitosisNode._parentVarName
  
    // No parent element
    if (!mitosisNode._parentNode) {
      if (mitosisComponent._rootParentVarName) {
        mitosisNode._parentVarName = mitosisComponent._rootParentVarName
        return mitosisNode._parentVarName
      }
  
      mitosisNode._parentVarName = makeUniqueSymbol(
        mitosisComponent, `root_parent`)
      mitosisComponent._rootParentVarName = mitosisNode._parentVarName
  
      // Declare the object (with mostly empty values)
      const declStr =
            `const ${mitosisNode._parentVarName} = {\n` +
            `    key: '',\n` +
            `    tag: '',\n` +
            `    node: {},\n` +
            `    deps: {}, \n` +
            `    props: props,\n` +
            `    state: {},\n` +
            `    parent: {}\n` +
            `    context: ${extractContext(mitosisComponent, mitosisNode)}\n` +
            `  }`
      mitosisComponent._reactDecls.push(declStr)
  
      return mitosisNode._parentVarName
    } else {
      // Parent element exists, extract it
      mitosisNode._parentVarName = 
        extractElementObject(mitosisComponent, mitosisNode._parentNode)
  
      return mitosisNode._parentVarName
    }
  }
  
  export function extractTopElementObject(mitosisComponent, mitosisNode) {
    if (mitosisComponent._elementVarName)
      return mitosisComponent._elementVarName
  
    if (mitosisNode._elementVarName)
      return mitosisNode._elementVarName
  
    const dobj = mitosisNode._domqlObj
    if (!dobj) {
      console.error("ERROR: domql object is undefined/null!")
      return null
    }
  
    // Make sure to import context
    mitosisComponent._useContext = true
  
    // Extract node (using useRef)
    const nodeVarName = extractNode(mitosisComponent, mitosisNode)
  
    // Extract context
    const contextVarName = extractContext(mitosisComponent, mitosisNode)
  
    // Create unique variable name & update symbol table
    const varName = makeUniqueSymbol(mitosisComponent, mitosisComponent._overrideDomqlElementObj ?? DOMQL_ELEMENT_OBJ_VAR_NAME)
  
    // Import @symbo.ls/create
    addMitosisImport(mitosisComponent.imports, 'create', '@symbo.ls/create')
    addMitosisImport(mitosisComponent.imports, 'deepMerge', '@domql/utils')
  
    // Determine original domql object var name
    if (!mitosisComponent._origVarName) {
      mitosisComponent._origVarName = makeUniqueGlobalSymbol(
        mitosisComponent,
        DOMQL_ORIG_OBJ_VAR_NAME
      )
    }
    const origVarName = mitosisComponent._origVarName
  
    // Declare the object
    const declStr =`
    const { domqlElementObject, children, ...restProps } = props
    const cleanProps = deepMerge({}, { props: restProps }, ['domqlElementObject', 'children'])
    const ${varName} = {
      ...create({
        ...deepMerge(cleanProps, ${origVarName}),
        ${CONTEXT_VAR_NAME}
      }, { 
        domqlOptions: { onlyResolveExtends: true } 
      })
    }
  
    ${varName}.node = ${nodeVarName}
  `
    mitosisComponent._reactDecls.push(declStr)
  
    // Override props
    mitosisComponent._reactDecls.push(
      `${varName}.props = {\n` +
      `    ...${varName}.props,\n` +
      `    ...props\n` +
      `  }`)
  
    // Mark the element var as used
    mitosisNode._elementVarName = varName
    mitosisComponent._elementVarName = varName
  
    return mitosisComponent._elementVarName
  }
  
  // Declares an object in the component that looks like the 'element' object
  // passed to domql functions, basically simulating a domql element object
  export function extractElementObject(mitosisComponent, mitosisNode) {
    if (!mitosisNode) {
      console.error("ERROR: mitosisNode not given!")
      return null
    }
  
    if (mitosisNode._isFirst) {
      return extractTopElementObject(mitosisComponent, mitosisNode)
    }
  
    const dobj = mitosisNode._domqlObj
    if (!dobj) {
      console.error("ERROR: domql object is undefined/null!")
      return null
    }
  
    if (mitosisNode._elementVarName)
      return mitosisNode._elementVarName
  
    if (mitosisComponent._overrideDomqlElementObj) {
      mitosisNode._elementVarName = mitosisComponent._overrideDomqlElementObj
      return mitosisNode._elementVarName
    }
  
    // Create unique variable name & update symbol table
    const varName = makeUniqueSymbol(
      mitosisComponent,
      `${mitosisComponent._overrideDomqlElementObj ?? DOMQL_ELEMENT_OBJ_VAR_NAME}_${mitosisNode._resolvedTag}`
    )
  
    const addr = mitosisNode._dobjAddress.reduce(
      (acc, itm) => `${acc}["${itm}"]`, '')
  
    // TODO: extract state as well
    mitosisComponent._reactDecls.push(
      `const ${varName} = ${mitosisComponent._elementVarName}${addr}`)
  
    // Assign node
    const refVarName = extractNode(mitosisComponent, mitosisNode)
    mitosisComponent._reactDecls.push(`${varName}.node = ${refVarName}`)
  
    // Mark the element var as used
    mitosisNode._elementVarName = varName
  
    return mitosisNode._elementVarName
  }
  
  const setPropsCollectionFn = (parent, childExtend, childrenOverrides) => {
    if (!childrenOverrides || childrenOverrides.length === 0) return []
    return childrenOverrides.map((value) => ({
      props: (value !== null && typeof value === 'object') ? value : { value }
    })).map((ovr, idx) => ({
      key: idx.toString(),
      tag: childExtend.tag ?? 'div',
      context: childExtend.context ?? parent.context,
      state: childExtend.state,
      // NOTE: props skipped deliberately
      parent: parent,
      ...ovr
    }))
  }
  
  const setStateCollectionFn = (parent, childExtend, childrenOverrides) => {
    if (!childrenOverrides || childrenOverrides.length === 0) return []
    return childrenOverrides.map((value) => ({
      state: (value !== null && typeof value === 'object') ? value : { value }
    })).map((ovr, idx) => ({
      key: idx.toString(),
      tag: childExtend.tag ?? 'div',
      context: childExtend.context ?? parent.context,
      // NOTE: state skipped deliberately
      props: childExtend.props,
      parent: parent,
      ...ovr
    }))
  }
  
  const setCollectionFn = (parent, childExtend, childrenOverrides) => {
    if (!childrenOverrides || childrenOverrides.length === 0) return []
    return childrenOverrides.map((ovr, idx) => ({
      key: idx.toString(),
      tag: childExtend.tag ?? 'div',
      context: childExtend.context ?? parent.context,
      props: childExtend.props,
      state: childExtend.state,
      parent: parent,
      ...ovr
    }))
  }
  
  export function extractCollection(mitosisComponent, mitosisNode,
                                    collType, filterFn, convertOpts) {
    // The invocation should look something like this (example in React):
    // <>
    //   {setStateCollection(el, { tag: 'li' }, filter(el)).map((item) => (
    //     <li onClick={li_onClick(item)}>{item.state.value}</li>
    //   ))}
    // </>
    //
    // createChildren will return an array of domql element objects. Then we loop
    // over them, creating each child.
    // * filter(el) will be something like: ({ state }) => state.myArray
   
    // Extract the filter function
    const filterFnName = `${collType}_filter`
    const filterFnInvocationStr = extractFunction(
      mitosisComponent, mitosisNode, filterFnName, filterFn)
  
    // Determine which collection fn and name to use
    let collectionFn, collectionFnName;
    switch (collType) {
    case 'state': 
      collectionFn = setStateCollectionFn
      collectionFnName = 'setStateCollection'
      break
    case 'props':
      collectionFn = setPropsCollectionFn
      collectionFnName = 'setPropsCollection'
      break
    case 'collection':
    default:
      collectionFn = setCollectionFn
      collectionFnName = 'setCollection'
      break
    }
  
    // Declare the collection function inside the mitosis component
    const fnStr = collectionFn.toString()
    const declArgs = extractFnArgs(fnStr)
    const fnBody = extractFnBody(fnStr)
    const uniqueFnName = makeUniqueSymbol(mitosisComponent, collectionFnName)
    mitosisComponent.state[uniqueFnName] = {
      code: `${uniqueFnName}(${declArgs}) {${trimCurlyBraces(fnBody)}}`,
      type: 'method',
    }
  
    // Make invocation args for the collection function call
    // TODO: here we may not need addr, we can just use extractElementObject(mitosisComponent, mitosisNode)
    const parentArg = extractElementObject(mitosisComponent, mitosisNode)
    const addr = mitosisNode._dobjAddress.reduce(
      (acc, itm) => `${acc}["${itm}"]`, mitosisComponent._overrideDomqlElementObj ?? DOMQL_ELEMENT_OBJ_VAR_NAME)
    const childExtendArg = `${addr}["childExtend"]`
    const childrenOverridesArg = filterFnInvocationStr
    const invocationArgs = generateFnArgs([{
      argType: ARG_TYPE.NORMAL,
      identifiers: [{ name: parentArg, alias: null }],
    }, {
      argType: ARG_TYPE.NORMAL,
      identifiers: [{ name: childExtendArg, alias: null }],
    }, {
      argType: ARG_TYPE.NORMAL,
      identifiers: [{ name: childrenOverridesArg, alias: null }]
    }])
    const finalInvocationStr = `${uniqueFnName}(${invocationArgs})`
  
    // Make For node
    const forNode = newMitosisNode('For', {
      _parentNode: mitosisNode,
      _domqlObj: mitosisNode._domqlObj,
      _resolvedTag: 'For',
      _isFirst: false,
    })
  
    // 'each' should point to what $setStateCollection returns
    forNode.bindings.each = {
      code: finalInvocationStr,
      type: 'single'
    }
  
    forNode.scope = {
      forName: 'item',
      // NOTE: Mitosis supports indexName, but we don't need it
      // indexName: 'index',
    }
  
    let templateNode = null;
    let templateComponent = null;
    if (!mitosisNode._domqlObj.childExtend) {
      templateNode = makeDefaultForTemplateNode()
    } else {
      // Construct template from childExtend object
      const { mitosisIR } = convert(
        mitosisNode._domqlObj.childExtend,
        mitosisComponent._desiredFormat, {
          ...convertOpts,
          caller: 'extractCollection', // Set so we can distinguish between calls
          returnMitosisIR: true,
          resolveUsing: 'smbls',
          initialMitosisComponent: {
            ...mitosisComponent,
            _elementVarName: 'item',
            _overrideDomqlElementObj: 'item'
          }
        }
      )
  
      if (!mitosisIR || !mitosisIR.children || mitosisIR.children.length < 1 ||
          !mitosisIR.children[0]) {
        templateNode = makeDefaultForTemplateNode()
      } else {
        templateNode = mitosisIR.children[0]
        templateComponent = mitosisIR
      }
    }
  
    // Merge state, imports, refs and _reactDecls
    if (templateComponent) {
      const mc = mitosisComponent
      mc.state = deepMerge(mc.state, templateComponent.state, [])
      // Duplicate imports created here are handled during the cleanup stage
      mc.imports = mc.imports.concat(templateComponent.imports)
      mc.refs = deepMerge(mc.refs, templateComponent.refs, [])
      mc._reactDecls = deepMerge(mc._reactDecls, templateComponent._reactDecls, [])
    }
  
    forNode.children.push(templateNode)
    mitosisNode.children.push(forNode)
  }