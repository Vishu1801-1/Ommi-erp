import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { boolean, integer, jsonb, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { z } from "zod";

export const workflowDefinitions = pgTable("workflow_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workflowKey: text("workflow_key").notNull().unique(),
  entityType: text("entity_type").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  initialState: text("initial_state").notNull(),
  stateConfig: jsonb("state_config").$type<Record<string, unknown>>(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertWorkflowDefinitionSchema = createInsertSchema(workflowDefinitions).omit({ id: true, createdAt: true });
export type InsertWorkflowDefinition = z.infer<typeof insertWorkflowDefinitionSchema>;
export type WorkflowDefinitionRecord = typeof workflowDefinitions.$inferSelect;

export const workflowTransitions = pgTable("workflow_transitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workflowDefinitionId: varchar("workflow_definition_id").notNull(),
  fromState: text("from_state").notNull(),
  toState: text("to_state").notNull(),
  commandKey: text("command_key").notNull(),
  rolePolicy: jsonb("role_policy").$type<string[]>(),
  departmentPolicy: jsonb("department_policy").$type<string[]>(),
  plantPolicy: jsonb("plant_policy").$type<string[]>(),
  preconditions: jsonb("preconditions").$type<string[]>(),
  sideEffects: jsonb("side_effects").$type<string[]>(),
  reversalState: text("reversal_state"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertWorkflowTransitionSchema = createInsertSchema(workflowTransitions).omit({ id: true, createdAt: true });
export type InsertWorkflowTransition = z.infer<typeof insertWorkflowTransitionSchema>;
export type WorkflowTransition = typeof workflowTransitions.$inferSelect;

export const approvalRequirements = pgTable("approval_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id").notNull(),
  transitionKey: text("transition_key").notNull(),
  status: text("status").notNull().default("PENDING"),
  requestedBy: varchar("requested_by"),
  approverId: varchar("approver_id"),
  approverRole: text("approver_role"),
  reason: text("reason"),
  requestedAt: timestamp("requested_at").default(sql`now()`),
  approvedAt: timestamp("approved_at"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
});

export const insertApprovalRequirementSchema = createInsertSchema(approvalRequirements).omit({ id: true, requestedAt: true });
export type InsertApprovalRequirement = z.infer<typeof insertApprovalRequirementSchema>;
export type ApprovalRequirementRecord = typeof approvalRequirements.$inferSelect;

export const domainEvents = pgTable("domain_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventKey: text("event_key").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id").notNull(),
  aggregateId: varchar("aggregate_id"),
  sourceCommand: text("source_command"),
  sourceState: text("source_state"),
  targetState: text("target_state"),
  actorId: varchar("actor_id"),
  plantId: varchar("plant_id"),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDomainEventSchema = createInsertSchema(domainEvents).omit({ id: true, createdAt: true });
export type InsertDomainEvent = z.infer<typeof insertDomainEventSchema>;
export type DomainEventRecord = typeof domainEvents.$inferSelect;

export const exceptionCases = pgTable("exception_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseNumber: text("case_number").notNull().unique(),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id").notNull(),
  severity: text("severity").notNull().default("MEDIUM"),
  status: text("status").notNull().default("OPEN"),
  category: text("category").notNull(),
  raisedBy: varchar("raised_by"),
  ownerId: varchar("owner_id"),
  summary: text("summary").notNull(),
  details: text("details"),
  resolution: text("resolution"),
  openedAt: timestamp("opened_at").default(sql`now()`),
  closedAt: timestamp("closed_at"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
});

export const insertExceptionCaseSchema = createInsertSchema(exceptionCases).omit({ id: true, openedAt: true });
export type InsertExceptionCase = z.infer<typeof insertExceptionCaseSchema>;
export type ExceptionCase = typeof exceptionCases.$inferSelect;

export const traceabilityLinks = pgTable("traceability_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  linkType: text("link_type").notNull(),
  sourceType: text("source_type").notNull(),
  sourceId: varchar("source_id").notNull(),
  targetType: text("target_type").notNull(),
  targetId: varchar("target_id").notNull(),
  sourceNumber: text("source_number"),
  targetNumber: text("target_number"),
  heatNumberId: varchar("heat_number_id"),
  productId: varchar("product_id"),
  plantId: varchar("plant_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertTraceabilityLinkSchema = createInsertSchema(traceabilityLinks).omit({ id: true, createdAt: true });
export type InsertTraceabilityLink = z.infer<typeof insertTraceabilityLinkSchema>;
export type TraceabilityLink = typeof traceabilityLinks.$inferSelect;

export const agents = pgTable("agents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentKey: text("agent_key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  domain: text("domain").notNull(),
  status: text("status").notNull().default("ACTIVE"),
  modelProvider: text("model_provider").notNull(),
  modelName: text("model_name").notNull(),
  config: jsonb("config").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertAgentSchema = createInsertSchema(agents).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agents.$inferSelect;

export const promptVersions = pgTable("prompt_versions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  promptKey: text("prompt_key").notNull(),
  version: integer("version").notNull(),
  promptBody: text("prompt_body").notNull(),
  systemInstructions: text("system_instructions"),
  toolsAllowed: jsonb("tools_allowed").$type<string[]>(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertPromptVersionSchema = createInsertSchema(promptVersions).omit({ id: true, createdAt: true });
export type InsertPromptVersion = z.infer<typeof insertPromptVersionSchema>;
export type PromptVersion = typeof promptVersions.$inferSelect;

export const agentRuns = pgTable("agent_runs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").notNull(),
  runKey: text("run_key").notNull().unique(),
  entityType: text("entity_type"),
  entityId: varchar("entity_id"),
  status: text("status").notNull().default("QUEUED"),
  promptVersionId: varchar("prompt_version_id"),
  inputPayload: jsonb("input_payload").$type<Record<string, unknown>>(),
  outputSummary: text("output_summary"),
  actorId: varchar("actor_id"),
  approvedBy: varchar("approved_by"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertAgentRunSchema = createInsertSchema(agentRuns).omit({ id: true, createdAt: true });
export type InsertAgentRun = z.infer<typeof insertAgentRunSchema>;
export type AgentRun = typeof agentRuns.$inferSelect;

export const agentTasks = pgTable("agent_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentRunId: varchar("agent_run_id").notNull(),
  taskKey: text("task_key").notNull(),
  title: text("title").notNull(),
  status: text("status").notNull().default("PENDING"),
  sequence: integer("sequence").notNull().default(0),
  taskInput: jsonb("task_input").$type<Record<string, unknown>>(),
  taskOutput: jsonb("task_output").$type<Record<string, unknown>>(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
});

export const insertAgentTaskSchema = createInsertSchema(agentTasks).omit({ id: true });
export type InsertAgentTask = z.infer<typeof insertAgentTaskSchema>;
export type AgentTask = typeof agentTasks.$inferSelect;

export const toolDefinitions = pgTable("tool_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  toolKey: text("tool_key").notNull().unique(),
  domain: text("domain").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  riskLevel: text("risk_level").notNull().default("LOW"),
  requiresApproval: boolean("requires_approval").default(false),
  inputSchema: jsonb("input_schema").$type<Record<string, unknown>>(),
  outputSchema: jsonb("output_schema").$type<Record<string, unknown>>(),
  permissions: jsonb("permissions").$type<string[]>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertToolDefinitionSchema = createInsertSchema(toolDefinitions).omit({ id: true, createdAt: true });
export type InsertToolDefinition = z.infer<typeof insertToolDefinitionSchema>;
export type ToolDefinition = typeof toolDefinitions.$inferSelect;

export const toolCalls = pgTable("tool_calls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentRunId: varchar("agent_run_id").notNull(),
  toolDefinitionId: varchar("tool_definition_id").notNull(),
  status: text("status").notNull().default("PENDING"),
  requestPayload: jsonb("request_payload").$type<Record<string, unknown>>(),
  responsePayload: jsonb("response_payload").$type<Record<string, unknown>>(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  errorMessage: text("error_message"),
});

export const insertToolCallSchema = createInsertSchema(toolCalls).omit({ id: true });
export type InsertToolCall = z.infer<typeof insertToolCallSchema>;
export type ToolCall = typeof toolCalls.$inferSelect;

export const toolResults = pgTable("tool_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  toolCallId: varchar("tool_call_id").notNull(),
  resultType: text("result_type").notNull().default("JSON"),
  isError: boolean("is_error").default(false),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertToolResultSchema = createInsertSchema(toolResults).omit({ id: true, createdAt: true });
export type InsertToolResult = z.infer<typeof insertToolResultSchema>;
export type ToolResult = typeof toolResults.$inferSelect;

export const agentArtifacts = pgTable("agent_artifacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentRunId: varchar("agent_run_id").notNull(),
  artifactType: text("artifact_type").notNull(),
  title: text("title").notNull(),
  storageKey: text("storage_key"),
  mimeType: text("mime_type"),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertAgentArtifactSchema = createInsertSchema(agentArtifacts).omit({ id: true, createdAt: true });
export type InsertAgentArtifact = z.infer<typeof insertAgentArtifactSchema>;
export type AgentArtifact = typeof agentArtifacts.$inferSelect;

export const agentApprovals = pgTable("agent_approvals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentRunId: varchar("agent_run_id").notNull(),
  toolCallId: varchar("tool_call_id"),
  status: text("status").notNull().default("PENDING"),
  requestedBy: varchar("requested_by"),
  approverId: varchar("approver_id"),
  approvalType: text("approval_type").notNull(),
  reason: text("reason"),
  decisionNotes: text("decision_notes"),
  requestedAt: timestamp("requested_at").default(sql`now()`),
  decidedAt: timestamp("decided_at"),
});

export const insertAgentApprovalSchema = createInsertSchema(agentApprovals).omit({ id: true, requestedAt: true });
export type InsertAgentApproval = z.infer<typeof insertAgentApprovalSchema>;
export type AgentApproval = typeof agentApprovals.$inferSelect;

export const knowledgeSources = pgTable("knowledge_sources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sourceKey: text("source_key").notNull().unique(),
  sourceType: text("source_type").notNull(),
  entityType: text("entity_type"),
  entityId: varchar("entity_id"),
  title: text("title").notNull(),
  status: text("status").notNull().default("ACTIVE"),
  storageKey: text("storage_key"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertKnowledgeSourceSchema = createInsertSchema(knowledgeSources).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertKnowledgeSource = z.infer<typeof insertKnowledgeSourceSchema>;
export type KnowledgeSource = typeof knowledgeSources.$inferSelect;

export const knowledgeChunks = pgTable("knowledge_chunks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  knowledgeSourceId: varchar("knowledge_source_id").notNull(),
  chunkKey: text("chunk_key").notNull(),
  sequence: integer("sequence").notNull().default(0),
  content: text("content").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  embedding: jsonb("embedding").$type<number[]>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertKnowledgeChunkSchema = createInsertSchema(knowledgeChunks).omit({ id: true, createdAt: true });
export type InsertKnowledgeChunk = z.infer<typeof insertKnowledgeChunkSchema>;
export type KnowledgeChunk = typeof knowledgeChunks.$inferSelect;

export const evalCases = pgTable("eval_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  evalKey: text("eval_key").notNull().unique(),
  suite: text("suite").notNull(),
  title: text("title").notNull(),
  instructions: text("instructions").notNull(),
  expectedOutcome: text("expected_outcome"),
  scoringConfig: jsonb("scoring_config").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertEvalCaseSchema = createInsertSchema(evalCases).omit({ id: true, createdAt: true });
export type InsertEvalCase = z.infer<typeof insertEvalCaseSchema>;
export type EvalCase = typeof evalCases.$inferSelect;

export const evalRuns = pgTable("eval_runs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  evalCaseId: varchar("eval_case_id").notNull(),
  agentRunId: varchar("agent_run_id"),
  status: text("status").notNull().default("QUEUED"),
  score: integer("score"),
  resultSummary: text("result_summary"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertEvalRunSchema = createInsertSchema(evalRuns).omit({ id: true, createdAt: true });
export type InsertEvalRun = z.infer<typeof insertEvalRunSchema>;
export type EvalRun = typeof evalRuns.$inferSelect;

export const integrationEndpoints = pgTable("integration_endpoints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  endpointKey: text("endpoint_key").notNull().unique(),
  appCode: text("app_code").notNull(),
  direction: text("direction").notNull(),
  transport: text("transport").notNull(),
  url: text("url"),
  authConfig: jsonb("auth_config").$type<Record<string, unknown>>(),
  status: text("status").notNull().default("ACTIVE"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertIntegrationEndpointSchema = createInsertSchema(integrationEndpoints).omit({ id: true, createdAt: true });
export type InsertIntegrationEndpoint = z.infer<typeof insertIntegrationEndpointSchema>;
export type IntegrationEndpoint = typeof integrationEndpoints.$inferSelect;

export const integrationSubscriptions = pgTable("integration_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  endpointId: varchar("endpoint_id").notNull(),
  eventKey: text("event_key").notNull(),
  entityType: text("entity_type"),
  isActive: boolean("is_active").default(true),
  filterConfig: jsonb("filter_config").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertIntegrationSubscriptionSchema = createInsertSchema(integrationSubscriptions).omit({ id: true, createdAt: true });
export type InsertIntegrationSubscription = z.infer<typeof insertIntegrationSubscriptionSchema>;
export type IntegrationSubscription = typeof integrationSubscriptions.$inferSelect;

export const outboundMessages = pgTable("outbound_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  endpointId: varchar("endpoint_id").notNull(),
  eventKey: text("event_key").notNull(),
  entityType: text("entity_type"),
  entityId: varchar("entity_id"),
  status: text("status").notNull().default("PENDING"),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  queuedAt: timestamp("queued_at").default(sql`now()`),
  deliveredAt: timestamp("delivered_at"),
});

export const insertOutboundMessageSchema = createInsertSchema(outboundMessages).omit({ id: true, queuedAt: true });
export type InsertOutboundMessage = z.infer<typeof insertOutboundMessageSchema>;
export type OutboundMessage = typeof outboundMessages.$inferSelect;

export const inboundMessages = pgTable("inbound_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  endpointId: varchar("endpoint_id").notNull(),
  messageKey: text("message_key").notNull().unique(),
  status: text("status").notNull().default("RECEIVED"),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  receivedAt: timestamp("received_at").default(sql`now()`),
  processedAt: timestamp("processed_at"),
});

export const insertInboundMessageSchema = createInsertSchema(inboundMessages).omit({ id: true, receivedAt: true });
export type InsertInboundMessage = z.infer<typeof insertInboundMessageSchema>;
export type InboundMessage = typeof inboundMessages.$inferSelect;

export const deliveryAttempts = pgTable("delivery_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  outboundMessageId: varchar("outbound_message_id").notNull(),
  attemptNumber: integer("attempt_number").notNull().default(1),
  status: text("status").notNull().default("PENDING"),
  responseCode: integer("response_code"),
  responseBody: text("response_body"),
  attemptedAt: timestamp("attempted_at").default(sql`now()`),
});

export const insertDeliveryAttemptSchema = createInsertSchema(deliveryAttempts).omit({ id: true, attemptedAt: true });
export type InsertDeliveryAttempt = z.infer<typeof insertDeliveryAttemptSchema>;
export type DeliveryAttempt = typeof deliveryAttempts.$inferSelect;

export const replayRequests = pgTable("replay_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  endpointId: varchar("endpoint_id").notNull(),
  entityType: text("entity_type"),
  entityId: varchar("entity_id"),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("REQUESTED"),
  requestedBy: varchar("requested_by"),
  requestedAt: timestamp("requested_at").default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

export const insertReplayRequestSchema = createInsertSchema(replayRequests).omit({ id: true, requestedAt: true });
export type InsertReplayRequest = z.infer<typeof insertReplayRequestSchema>;
export type ReplayRequest = typeof replayRequests.$inferSelect;

export const deadLetterItems = pgTable("dead_letter_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sourceType: text("source_type").notNull(),
  sourceId: varchar("source_id").notNull(),
  reason: text("reason").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  retryable: boolean("retryable").default(true),
  status: text("status").notNull().default("OPEN"),
  createdAt: timestamp("created_at").default(sql`now()`),
  resolvedAt: timestamp("resolved_at"),
});

export const insertDeadLetterItemSchema = createInsertSchema(deadLetterItems).omit({ id: true, createdAt: true });
export type InsertDeadLetterItem = z.infer<typeof insertDeadLetterItemSchema>;
export type DeadLetterItem = typeof deadLetterItems.$inferSelect;
