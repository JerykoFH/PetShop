<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OtpMail extends Mailable
{
use Queueable, SerializesModels;

    public $otp;

    public function __construct($otp)
    {
        $this->otp = $otp;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Kode Verifikasi OTP Anda',
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: '<h3>Halo!</h3> <p>Kode OTP Kamu adalah: <b style="font-size: 24px;">' . $this->otp . '</b></p> <p>Jangan kasih tau siapa-siapa ya!</p>',
        );
    }
}
