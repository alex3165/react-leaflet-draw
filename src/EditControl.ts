import 'leaflet-draw'
import { useLeafletContext, type LeafletContextInterface } from '@react-leaflet/core'
import isEqual from 'fast-deep-equal'
import { DrawOptions, ControlPosition, DrawEvents } from 'leaflet'
import leaflet, { Control } from 'leaflet'
import { useRef, useEffect } from 'react'

const eventHandlers: Record<keyof EventHandlersType, string> = {
  onEdited: 'draw:edited',
  onDrawStart: 'draw:drawstart',
  onDrawStop: 'draw:drawstop',
  onDrawVertex: 'draw:drawvertex',
  onEditStart: 'draw:editstart',
  onEditMove: 'draw:editmove',
  onEditResize: 'draw:editresize',
  onEditVertex: 'draw:editvertex',
  onEditStop: 'draw:editstop',
  onDeleted: 'draw:deleted',
  onDeleteStart: 'draw:deletestart',
  onDeleteStop: 'draw:deletestop',
}

interface EventHandlersType {
  onEdited?: (v: DrawEvents.Edited) => void
  onDrawStart?: (v: DrawEvents.DrawStart) => void
  onDrawStop?: (v: DrawEvents.DrawStop) => void
  onDrawVertex?: (v: DrawEvents.DrawVertex) => void
  onEditStart?: (v: DrawEvents.EditStart) => void
  onEditMove?: (v: DrawEvents.EditMove) => void
  onEditResize?: (v: DrawEvents.EditResize) => void
  onEditVertex?: (v: DrawEvents.EditVertex) => void
  onEditStop?: (v: DrawEvents.EditStop) => void
  onDeleted?: (v: DrawEvents.Deleted) => void
  onDeleteStart?: (v: DrawEvents.DeleteStart) => void
  onDeleteStop?: (v: DrawEvents.DeleteStop) => void
}

interface EditControlProps extends EventHandlersType {
  onCreated?: (v: DrawEvents.Created) => void
  onMounted?: Function
  edit?: Omit<Control.EditOptions, 'featureGroup'>
  draw: {
    polyline?: DrawOptions.PolylineOptions | boolean
    polygon?: DrawOptions.PolygonOptions | boolean
    rectangle?: DrawOptions.RectangleOptions | boolean
    circle?: DrawOptions.CircleOptions | boolean
    marker?: DrawOptions.MarkerOptions | boolean
    circlemarker?: DrawOptions.CircleOptions | boolean
  }

  position: ControlPosition
}

const EditControl = (props: EditControlProps) => {
  const context = useLeafletContext()
  const drawRef = useRef<Control.Draw | undefined>(undefined)
  const propsRef = useRef<EditControlProps>(props)

  const onDrawCreate = (e: DrawEvents.Created) => {
    const container = context.layerContainer || context.map
    container.addLayer(e.layer)
    if (props.onCreated) {
      props.onCreated(e)
    }
  }

  useEffect(() => {
    const { map } = context

    for (const [eventKey, eventValue] of Object.entries(eventHandlers)) {
      const key = eventKey as keyof EventHandlersType
      const eventFn = props[key]
      if (eventFn) {
        map.on(eventValue, eventFn)
      }
    }
    map.on(leaflet.Draw.Event.CREATED, onDrawCreate)
    drawRef.current = createDrawElement(props, context)
    map.addControl(drawRef.current)
    props.onMounted && props.onMounted(drawRef.current)

    return () => {
      map.off(leaflet.Draw.Event.CREATED, onDrawCreate)

      for (const [eventKey, eventValue] of Object.entries(eventHandlers)) {
        const key = eventKey as keyof EventHandlersType
        const eventFn = props[key]
        if (eventFn) {
          map.off(eventValue, eventFn)
        }
      }

      drawRef.current?.remove()
    }
  }, [props.onCreated, props.onDeleted, props.onEdited])

  useEffect(() => {
    if (
      isEqual(props.draw, propsRef.current.draw) &&
      isEqual(props.edit, propsRef.current.edit) &&
      props.position === propsRef.current.position
    ) {
      return
    }
    const { map } = context

    drawRef.current?.remove()
    drawRef.current = createDrawElement(props, context)
    drawRef.current.addTo(map)

    const { onMounted } = props
    onMounted && onMounted(drawRef.current)

    return () => {
      drawRef.current?.remove()
    }
  }, [props.draw, props.edit, props.position, props.onCreated, props.onDeleted, props.onEdited])

  return null
}

const createDrawElement = (
  { draw, edit, position }: EditControlProps,
  { layerContainer }: LeafletContextInterface
) => {
  const options: DrawConstructorOptions = {
    edit: {
      ...edit,
      featureGroup: layerContainer,
    },
  }

  if (draw) {
    options.draw = { ...draw }
  }

  if (position) {
    options.position = position
  }

  return new Control.Draw(options)
}

export default EditControl
