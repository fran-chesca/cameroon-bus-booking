<?php

namespace App\Mail;

use App\Models\Agency;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AgencyRejected extends Mailable
{
    use Queueable, SerializesModels;

    public $agency;
    public $user;
    public $reason;

    public function __construct(Agency $agency, User $user, string $reason)
    {
        $this->agency = $agency;
        $this->user = $user;
        $this->reason = $reason;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Agency Application Status - CameroonBus',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.agency.rejected',
        );
    }
}
