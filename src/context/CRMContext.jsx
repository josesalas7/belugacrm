import React, { createContext, useContext, useReducer, useCallback } from 'react'
import { INITIAL_LEADS, PIPELINE_STAGES, ASSESSORES, BOT_QUESTIONS, ALERT_DAYS_DEFAULT } from '../data/initialData'
import { generateId } from '../utils/helpers'

const CRMContext = createContext()

const initialState = {
  leads: INITIAL_LEADS,
  stages: PIPELINE_STAGES,
  assessores: ASSESSORES,
  botQuestions: BOT_QUESTIONS,
  alertDays: ALERT_DAYS_DEFAULT,
  notifications: [],
}

function crmReducer(state, action) {
  switch (action.type) {
    case 'ADD_LEAD':
      return { ...state, leads: [...state.leads, { ...action.payload, id: generateId() }] }

    case 'UPDATE_LEAD':
      return {
        ...state,
        leads: state.leads.map(l => l.id === action.payload.id ? { ...l, ...action.payload.data } : l),
      }

    case 'DELETE_LEAD':
      return { ...state, leads: state.leads.filter(l => l.id !== action.payload) }

    case 'MOVE_LEAD':
      return {
        ...state,
        leads: state.leads.map(l =>
          l.id === action.payload.leadId
            ? { ...l, stage: action.payload.newStage, lastInteraction: new Date().toISOString() }
            : l
        ),
      }

    case 'REORDER_PIPELINE':
      return { ...state, leads: action.payload }

    case 'SET_AI_INSIGHTS':
      return {
        ...state,
        leads: state.leads.map(l =>
          l.id === action.payload.leadId
            ? { ...l, aiInsights: action.payload.insights, lastInteraction: new Date().toISOString() }
            : l
        ),
      }

    case 'SET_REUNIAO':
      return {
        ...state,
        leads: state.leads.map(l =>
          l.id === action.payload.leadId
            ? { ...l, reuniao: action.payload.reuniao, lastInteraction: new Date().toISOString() }
            : l
        ),
      }

    case 'SET_RELATORIO':
      return {
        ...state,
        leads: state.leads.map(l =>
          l.id === action.payload.leadId
            ? { ...l, relatorio: action.payload.relatorio, lastInteraction: new Date().toISOString() }
            : l
        ),
      }

    case 'SET_PROPOSTA':
      return {
        ...state,
        leads: state.leads.map(l =>
          l.id === action.payload.leadId
            ? { ...l, proposta: action.payload.proposta, lastInteraction: new Date().toISOString() }
            : l
        ),
      }

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [{ id: generateId(), ...action.payload, timestamp: new Date().toISOString() }, ...state.notifications],
      }

    case 'DISMISS_NOTIFICATION':
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.payload) }

    case 'SET_ALERT_DAYS':
      return { ...state, alertDays: action.payload }

    case 'UPDATE_BOT_QUESTIONS':
      return { ...state, botQuestions: action.payload }

    default:
      return state
  }
}

export function CRMProvider({ children }) {
  const [state, dispatch] = useReducer(crmReducer, initialState)

  const addLead = useCallback((lead) => dispatch({ type: 'ADD_LEAD', payload: lead }), [])
  const updateLead = useCallback((id, data) => dispatch({ type: 'UPDATE_LEAD', payload: { id, data } }), [])
  const deleteLead = useCallback((id) => dispatch({ type: 'DELETE_LEAD', payload: id }), [])
  const moveLead = useCallback((leadId, newStage) => dispatch({ type: 'MOVE_LEAD', payload: { leadId, newStage } }), [])
  const reorderPipeline = useCallback((leads) => dispatch({ type: 'REORDER_PIPELINE', payload: leads }), [])
  const setAiInsights = useCallback((leadId, insights) => dispatch({ type: 'SET_AI_INSIGHTS', payload: { leadId, insights } }), [])
  const setReuniao = useCallback((leadId, reuniao) => dispatch({ type: 'SET_REUNIAO', payload: { leadId, reuniao } }), [])
  const setRelatorio = useCallback((leadId, relatorio) => dispatch({ type: 'SET_RELATORIO', payload: { leadId, relatorio } }), [])
  const setProposta = useCallback((leadId, proposta) => dispatch({ type: 'SET_PROPOSTA', payload: { leadId, proposta } }), [])
  const addNotification = useCallback((notif) => dispatch({ type: 'ADD_NOTIFICATION', payload: notif }), [])
  const dismissNotification = useCallback((id) => dispatch({ type: 'DISMISS_NOTIFICATION', payload: id }), [])
  const setAlertDays = useCallback((days) => dispatch({ type: 'SET_ALERT_DAYS', payload: days }), [])
  const updateBotQuestions = useCallback((q) => dispatch({ type: 'UPDATE_BOT_QUESTIONS', payload: q }), [])

  const value = {
    ...state,
    addLead, updateLead, deleteLead, moveLead, reorderPipeline,
    setAiInsights, setReuniao, setRelatorio, setProposta,
    addNotification, dismissNotification, setAlertDays, updateBotQuestions,
  }

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>
}

export function useCRM() {
  const ctx = useContext(CRMContext)
  if (!ctx) throw new Error('useCRM must be used within CRMProvider')
  return ctx
}
