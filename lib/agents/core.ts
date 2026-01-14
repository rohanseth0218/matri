import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/supabase/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

type AgentMemory = {
  context: string
  action: string
  outcome: string
  feedback: string | null
}

type AgentTask = {
  id: string
  title: string
  description: string
  priority: string
}

type AgentProfile = {
  id: string
  name: string
  role: string
  goal: string
}

export class AutonomousAgent {
  private agent: AgentProfile
  private supabase: any
  private model: any

  constructor(agent: AgentProfile) {
    this.agent = agent
    this.model = genAI.getGenerativeModel({ model: 'gemini-3-pro-preview' })
  }

  // Initialize Supabase client
  private async initSupabase() {
    this.supabase = await createClient()
  }

  // Fetch agent's memory (past experiences)
  private async getMemory(limit = 5): Promise<AgentMemory[]> {
    if (!this.supabase) await this.initSupabase()
    
    const { data } = await this.supabase
      .from('agent_memory')
      .select('context, action, outcome, feedback')
      .eq('agent_id', this.agent.id)
      .order('created_at', { ascending: false })
      .limit(limit)

    return data || []
  }

  // Record a new memory
  private async recordMemory(taskId: string, context: string, action: string, outcome: string) {
    if (!this.supabase) await this.initSupabase()

    await this.supabase.from('agent_memory').insert({
      agent_id: this.agent.id,
      task_id: taskId,
      context,
      action,
      outcome
    })
  }

  // Core thinking loop
  async processTask(task: AgentTask) {
    const memory = await this.getMemory()
    
    const memoryContext = memory.map(m => 
      `[Past Experience] Context: ${m.context} | Action: ${m.action} | Outcome: ${m.outcome}`
    ).join('\n')

    const prompt = `
    You are an autonomous AI engineering agent named ${this.agent.name}.
    Your role is: ${this.agent.role}.
    Your primary goal is: ${this.agent.goal}.

    Task to Perform:
    Title: ${task.title}
    Description: ${task.description}
    Priority: ${task.priority}

    Your Past Learnings:
    ${memoryContext}

    Based on your role and past experiences, analyze this task and propose a plan of action. 
    Think step-by-step.
    
    Format your response as JSON:
    {
      "analysis": "Brief analysis of the task",
      "plan": ["Step 1", "Step 2", "Step 3"],
      "estimated_effort": "low|medium|high",
      "required_tools": ["list", "of", "tools"]
    }
    `

    try {
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      const text = response.text()
      
      // Basic JSON extraction (can be improved with better parsing logic from existing utils)
      const jsonStr = text.replace(/```json\n?|\n?```/g, '').trim()
      const plan = JSON.parse(jsonStr)

      // In a real system, this would trigger actual tool execution
      // For now, we simulate the "thought" process and recording
      
      await this.recordMemory(
        task.id,
        `Task Analysis: ${task.title}`,
        `Generated plan with ${plan.plan.length} steps`,
        `Plan created successfully. Estimated effort: ${plan.estimated_effort}`
      )

      return plan

    } catch (error) {
      console.error('Agent processing error:', error)
      throw error
    }
  }
}
