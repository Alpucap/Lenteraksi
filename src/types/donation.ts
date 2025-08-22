export interface DonationCreateRequest {
    donation_code: string
    donor_id: string
    recipient_id?: string
    donation_type: 'money'
    donation_name: string
    donation_description?: string
    notes?: string
    amount?: number
    payment_method?: string
}

export interface DonationUpdateRequest {
    recipient_id?: string
    donation_name?: string
    donation_description?: string
    donation_status?: 'pending' | 'approved' | 'in_progress' | 'completed' | 'rejected'
    notes?: string
    changed_by_user_id?: string
}

export interface FeedbackCreateRequest {
    donation_id: string
    user_id: string
    rating: 'ONE' | 'TWO' | 'THREE' | 'FOUR' | 'FIVE'
    comment?: string
}

export interface BatchOperationRequest {
    donation_ids: string[]
    action: 'update_status' | 'assign_recipient' | 'delete'
    data: any
    changed_by_user_id?: string
}